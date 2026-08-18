import { User } from "../models/user.model.js";
import { BrandProfile } from "../models/brandProfile.model.js";
import { Campaign } from "../models/campaign.model.js";
import { Collaboration } from "../models/collaboration.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

/**
 * @desc Get authenticated brand's detailed profile & activity statistics
 * @route GET /api/v1/brand/profile
 * @access Protected (Brand role)
 */
export const getBrandProfile = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized request",
      });
    }

    // 1. Fetch user data
    const user = await User.findById(userId).select("-password").lean();
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Brand user account not found",
      });
    }

    // 2. Find or auto-initialize BrandProfile
    let profile = await BrandProfile.findOne({ userId }).lean();
    if (!profile) {
      const newProfile = await BrandProfile.create({
        userId,
        companyName: user.name || "Brand Partner",
        Image: user.profileImage || "",
      });
      profile = newProfile.toObject();
    }

    // 3. Compute real-time Brand Statistics
    const [totalCampaigns, activeCampaigns, campaigns] = await Promise.all([
      Campaign.countDocuments({ brandId: userId }),
      Campaign.countDocuments({ brandId: userId, status: "active" }),
      Campaign.find({ brandId: userId })
        .select("title budget status applicants applications createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    // Count total applicants across brand campaigns
    let totalApplications = 0;
    campaigns.forEach((camp) => {
      if (Array.isArray(camp.applications)) {
        totalApplications += camp.applications.length;
      } else if (Array.isArray(camp.applicants)) {
        totalApplications += camp.applicants.length;
      }
    });

    // Count active collaborations
    let activeCollaborations = 0;
    try {
      activeCollaborations = await Collaboration.countDocuments({
        brandId: userId,
        status: { $in: ["active", "in_progress", "accepted", "completed"] },
      });
    } catch {
      activeCollaborations = 0;
    }

    const stats = {
      totalCampaigns,
      activeCampaigns,
      totalApplications,
      activeCollaborations,
      recentCampaigns: campaigns,
    };

    return res.status(200).json({
      success: true,
      message: "Brand profile fetched successfully",
      data: {
        user,
        profile,
        stats,
      },
    });
  } catch (error) {
    console.error("Error in getBrandProfile:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch brand profile",
      error: error.message,
    });
  }
};

/**
 * @desc Update authenticated brand's profile details & logo
 * @route PUT /api/v1/brand/profile
 * @access Protected (Brand role)
 */
export const updateBrandProfile = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized request",
      });
    }

    const { companyName, description, location, contactPhone } = req.body || {};
    let imageUrl = req.body?.Image || req.body?.profileImage || req.body?.image;

    // Handle file upload if provided
    if (req.file) {
      const cloudinaryResponse = await uploadOnCloudinary(
        req.file.path,
        "brand_profiles",
      );
      if (cloudinaryResponse && (cloudinaryResponse.secure_url || cloudinaryResponse.url)) {
        imageUrl = cloudinaryResponse.secure_url || cloudinaryResponse.url;
      } else {
        imageUrl = `/uploads/${req.file.filename}`;
      }
    }

    const updateFields = {};
    if (companyName !== undefined) updateFields.companyName = String(companyName).trim();
    if (description !== undefined) updateFields.description = String(description).trim();
    if (location !== undefined) updateFields.location = String(location).trim();
    if (contactPhone !== undefined) updateFields.contactPhone = String(contactPhone).trim();
    if (imageUrl) updateFields.Image = imageUrl;

    // 1. Update BrandProfile
    const updatedProfile = await BrandProfile.findOneAndUpdate(
      { userId },
      { $set: updateFields },
      { new: true, upsert: true, runValidators: true },
    );

    // 2. Also update User model (name & profileImage)
    const userUpdates = {};
    if (companyName) userUpdates.name = String(companyName).trim();
    if (imageUrl) userUpdates.profileImage = imageUrl;

    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(userId, { $set: userUpdates });
    }

    const updatedUser = await User.findById(userId).select("-password").lean();

    return res.status(200).json({
      success: true,
      message: "Brand profile updated successfully",
      data: {
        user: updatedUser,
        profile: updatedProfile,
      },
    });
  } catch (error) {
    console.error("Error in updateBrandProfile:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update brand profile",
      error: error.message,
    });
  }
};

/**
 * @desc Upload brand logo image
 * @route POST /api/v1/brand/upload-image
 * @access Protected
 */
export const uploadBrandImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image file provided",
      });
    }

    const cloudinaryResponse = await uploadOnCloudinary(
      req.file.path,
      "brand_profiles",
    );

    let imageUrl = `/uploads/${req.file.filename}`;
    if (cloudinaryResponse && (cloudinaryResponse.secure_url || cloudinaryResponse.url)) {
      imageUrl = cloudinaryResponse.secure_url || cloudinaryResponse.url;
    }

    return res.status(200).json({
      success: true,
      message: "Image uploaded successfully",
      data: {
        url: imageUrl,
      },
    });
  } catch (error) {
    console.error("Error in uploadBrandImage:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to upload image",
      error: error.message,
    });
  }
};
