import { User } from "../models/user.model.js";
import { BrandProfile } from "../models/brandProfile.model.js";
import { InfluencerProfile } from "../models/influencerProfile.model.js";
import { Campaign } from "../models/campaign.model.js";

export const registerUser = async (req, res) => {
  try {
    // Support data passed in req.body.payload, req.body.userDetails, or directly in req.body
    const data = req.body?.payload || req.body?.userDetails || req.body;
    const { name, email, password, role } = data || {};

    // 1. Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // 2. Check if email already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // 3. Create User in MongoDB (password is automatically hashed by pre-save hook)
    const userRole = role ? role.toLowerCase().trim() : "influencer";
    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: userRole,
    });

    // 4. Automatically initialize the linked role profile
    if (userRole === "brand") {
      await BrandProfile.create({
        userId: newUser._id,
        companyName: newUser.name || "",
      });
    } else if (userRole === "influencer") {
      await InfluencerProfile.create({
        userId: newUser._id,
      });
    }

    // 5. Return safe user data without password
    const userResponse = await User.findById(newUser._id).select("-password");

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user: userResponse,
      },
    });
  } catch (error) {
    console.error("User registration failed:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    // Support data passed directly in req.body or inside req.body.payload

    const { email, password } = req.body;

    // 1. Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // 2. Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User with this email does not exist",
      });
    }

    // 3. Verify password
    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // 4. Check account status
    if (user.status === "blocked") {
      return res.status(403).json({
        success: false,
        message: "Your account is blocked. Please contact support.",
      });
    }

    // 5. Generate Access Token
    const accessToken = user.generateAccessToken();

    // 6. Sanitized user object without password
    const loggedInUser = await User.findById(user._id).select("-password");

    const cookieOptions = {
      httpOnly: true,
    };

    return res
      .status(200)
      .cookie("accessToken", accessToken, cookieOptions)
      .json({
        success: true,
        message: "Login successful",
        data: {
          user: loggedInUser,
          role: loggedInUser.role,
        },
      });
  } catch (error) {
    console.error("User login failed:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error during login",
      error: error.message,
    });
  }
};

export const logoutUser = async (req, res) => {
  try {
    const cookieOptions = {
      httpOnly: true,
    };

    return res.status(200).clearCookie("accessToken", cookieOptions).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("User logout failed:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error during logout",
      error: error.message,
    });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters long",
      });
    }

    const user = await User.findById(req.user?._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isPasswordValid = await user.isPasswordCorrect(currentPassword);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("Change password error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to change password",
      error: error.message,
    });
  }
};

export const getAllBrands = async (req, res) => {
  try {
    const brandUsers = await User.find({ role: "brand" })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    const userIds = brandUsers.map((u) => u._id);
    const profiles = await BrandProfile.find({
      userId: { $in: userIds },
    }).lean();
    const profileMap = new Map();
    profiles.forEach((p) => profileMap.set(p.userId.toString(), p));

    // Fetch campaigns per brand
    const campaigns = await Campaign.find({ brandId: { $in: userIds } }).lean();
    const campaignMap = new Map();
    const budgetMap = new Map();

    campaigns.forEach((c) => {
      const bId = c.brandId.toString();
      if (!campaignMap.has(bId)) {
        campaignMap.set(bId, []);
      }
      campaignMap.get(bId).push({
        id: c._id,
        _id: c._id,
        title: c.name,
        name: c.name,
        budget:
          Number(c.budget?.max) ||
          Number(c.budget?.min) ||
          Number(c.budget) ||
          0,
        platforms: c.platforms || [],
        status: c.status || "active",
      });

      const bVal =
        Number(c.budget?.max) || Number(c.budget?.min) || Number(c.budget) || 0;
      budgetMap.set(bId, (budgetMap.get(bId) || 0) + bVal);
    });

    const combined = brandUsers.map((user) => {
      const uIdStr = user._id.toString();
      const p = profileMap.get(uIdStr) || {};
      const brandCamps = campaignMap.get(uIdStr) || [];
      const totalBudget = budgetMap.get(uIdStr) || 0;

      return {
        _id: p._id || user._id,
        id: p._id || user._id,
        userId: user,
        companyName: p.companyName || user.name,
        name: user.name,
        email: user.email,
        profileImage: p.Image || user.profileImage || "",
        Image: p.Image || user.profileImage || "",
        description: p.description || "",
        location: p.location || "",
        contactPhone: p.contactPhone || "",
        campaignsCount: brandCamps.length,
        totalBudgetSpent: totalBudget,
        campaigns: brandCamps,
        status: user.status || "active",
        createdAt: user.createdAt,
      };
    });

    return res.status(200).json({
      success: true,
      count: combined.length,
      data: combined,
    });
  } catch (error) {
    console.error("Error in getAllBrands:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch brands",
      error: error.message,
    });
  }
};
