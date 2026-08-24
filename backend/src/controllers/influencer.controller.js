import mongoose from "mongoose";
import { InfluencerProfile } from "../models/influencerProfile.model.js";
import { User } from "../models/user.model.js";
import { InstagramAccount } from "../models/instagramAccount.model.js";
import { YoutubeAccount } from "../models/youtubeAccount.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

/**
 * Check whether an influencer profile is complete.
 * Essential criteria: profile exists, and bio, category, and location are provided.
 */
const checkIsProfileComplete = (profile) => {
  if (!profile) return false;

  // 1. Bio check
  const hasBio =
    typeof profile.bio === "string"
      ? profile.bio.trim().length > 0
      : Boolean(profile.bio);

  // 2. Category check (string or non-empty array)
  let hasCategory = false;
  if (typeof profile.category === "string") {
    hasCategory = profile.category.trim().length > 0;
  } else if (Array.isArray(profile.category)) {
    hasCategory = profile.category.filter(Boolean).length > 0;
  } else if (Array.isArray(profile.categories)) {
    hasCategory = profile.categories.filter(Boolean).length > 0;
  }

  // 3. Location check (string or structured object)
  let hasLocation = false;
  if (typeof profile.location === "string") {
    hasLocation = profile.location.trim().length > 0;
  } else if (typeof profile.location === "object" && profile.location !== null) {
    hasLocation = Boolean(
      (profile.location.country && String(profile.location.country).trim().length > 0) ||
      (profile.location.city && String(profile.location.city).trim().length > 0) ||
      (profile.location.state && String(profile.location.state).trim().length > 0) ||
      Object.values(profile.location).some(
        (v) => typeof v === "string" && v.trim().length > 0
      )
    );
  }

  return Boolean(hasBio && hasCategory && hasLocation);
};

/**
 * GET /api/influencer/profile/status or /api/v1/influencer/profile/status
 * Check if the logged-in influencer's profile is complete
 */
export const getProfileStatus = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        profileComplete: false,
        message: "Unauthorized request",
      });
    }

    const profile = await InfluencerProfile.findOne({ userId });

    if (!profile) {
      return res.status(200).json({
        success: true,
        profileComplete: false,
        message: "Influencer profile does not exist yet.",
        data: {
          profileComplete: false,
          profile: null,
        },
      });
    }

    const profileComplete = checkIsProfileComplete(profile);

    return res.status(200).json({
      success: true,
      profileComplete,
      message: profileComplete
        ? "Influencer profile is complete."
        : "Influencer profile is incomplete.",
      data: {
        profileComplete,
        profile,
      },
    });
  } catch (error) {
    console.error("Error checking influencer profile status:", error);
    return res.status(500).json({
      success: false,
      profileComplete: false,
      message: "Internal server error while checking profile status",
      error: error.message,
    });
  }
};

/**
 * GET /api/influencer/profile or /api/v1/influencer/profile
 * Retrieve profile data for the authenticated influencer
 */
export const getInfluencerProfile = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized request",
      });
    }

    let profile = await InfluencerProfile.findOne({ userId }).populate(
      "userId",
      "name email profileImage role status",
    ).lean();

    // If profile hasn't been created yet, create a default one
    if (!profile) {
      const newProf = await InfluencerProfile.create({ userId });
      profile = await InfluencerProfile.findById(newProf._id).populate(
        "userId",
        "name email profileImage role status",
      ).lean();
    }

    // Fetch linked InstagramAccount
    const igAccount = await InstagramAccount.findOne({
      userId,
      isConnected: true,
    })
      .select("-accessToken")
      .lean();

    // Fetch linked YoutubeAccount
    const ytAccount = await YoutubeAccount.findOne({
      userId,
      isConnected: true,
    }).lean();

    const profileData = {
      ...profile,
      isInstagramConnected: Boolean(igAccount?.isConnected),
      instagramAccount: igAccount || null,
      instagram: {
        username: igAccount?.username || "",
        followers: igAccount?.followersCount ?? 0,
        avgViews: igAccount?.avgViews ?? igAccount?.insights?.avgViews ?? 0,
        engagementRate: igAccount?.engagementRate ?? igAccount?.insights?.engagementRate ?? 0,
        avgLikes: igAccount?.avgLikes ?? igAccount?.insights?.avgLikes ?? 0,
        avgComments: igAccount?.avgComments ?? igAccount?.insights?.avgComments ?? 0,
      },
      isYoutubeConnected: Boolean(ytAccount?.isConnected),
      youtubeAccount: ytAccount || null,
      youtube: ytAccount
        ? {
            channel: ytAccount.handle || ytAccount.title || "",
            subscribers: ytAccount.subscriberCount ?? 0,
            avgViews: ytAccount.avgViews ?? 0,
            engagementRate: ytAccount.engagementRate ?? 0,
            avgLikes: ytAccount.avgLikes ?? 0,
            avgComments: ytAccount.avgComments ?? 0,
            videoCount: ytAccount.videoCount ?? 0,
            viewCount: ytAccount.viewCount ?? 0,
          }
        : null,
    };

    const profileComplete = checkIsProfileComplete(profileData);

    return res.status(200).json({
      success: true,
      profileComplete,
      data: profileData,
    });
  } catch (error) {
    console.error("Error fetching influencer profile:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while fetching profile",
      error: error.message,
    });
  }
};

/**
 * POST /api/influencer/upload-image or /api/v1/influencer/upload-image
 * Upload a profile avatar image
 */
export const uploadProfileImage = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized request",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image file provided for upload",
      });
    }

    let imageUrl = "";

    // Upload to Cloudinary
    const cloudinaryResponse = await uploadOnCloudinary(
      req.file.path,
      "influencer_profiles",
    );

    if (cloudinaryResponse && cloudinaryResponse.secure_url) {
      imageUrl = cloudinaryResponse.secure_url;
    } else {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    await InfluencerProfile.findOneAndUpdate(
      { userId },
      { $set: { profileImage: imageUrl } },
      { upsert: true },
    );
    await User.findByIdAndUpdate(userId, { $set: { profileImage: imageUrl } });

    return res.status(200).json({
      success: true,
      imageUrl,
      message: "Profile image uploaded successfully",
    });
  } catch (error) {
    console.error("Error uploading profile image:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to upload profile image",
      error: error.message,
    });
  }
};

/**
 * PUT/PATCH /api/influencer/profile
 * Update the authenticated influencer's profile
 */
export const updateInfluencerProfile = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized request",
      });
    }

    let profileImageUrl = req.body?.profileImage;

    if (req.file) {
      const cloudinaryResponse = await uploadOnCloudinary(
        req.file.path,
        "influencer_profiles",
      );
      if (cloudinaryResponse && (cloudinaryResponse.secure_url || cloudinaryResponse.url)) {
        profileImageUrl = cloudinaryResponse.secure_url || cloudinaryResponse.url;
      } else {
        profileImageUrl = `/uploads/${req.file.filename}`;
      }
    }

    const {
      bio,
      category,
      categories,
      location,
      languages,
      facebook,
      pricing,
      availability,
      name,
      work,
      pastWork,
    } = req.body || {};

    const updateFields = {};

    if (bio !== undefined) {
      updateFields.bio = typeof bio === "string" ? bio.trim() : String(bio || "");
    }

    const rawCategory = category !== undefined ? category : categories;
    if (rawCategory !== undefined) {
      if (Array.isArray(rawCategory)) {
        updateFields.category = rawCategory
          .filter(Boolean)
          .map((c) => String(c).trim())
          .join(", ");
      } else if (typeof rawCategory === "string") {
        updateFields.category = rawCategory.trim();
      }
    }

    if (location !== undefined) {
      if (typeof location === "object" && location !== null) {
        const locParts = [location.city, location.state, location.country]
          .filter(Boolean)
          .map((s) => String(s).trim());
        updateFields.location = locParts.length > 0 ? locParts.join(", ") : "";
      } else {
        updateFields.location =
          typeof location === "string" ? location.trim() : String(location || "");
      }
    }

    if (languages !== undefined) {
      if (Array.isArray(languages)) {
        updateFields.languages = languages
          .filter(Boolean)
          .map((lang) => String(lang).trim());
      } else if (typeof languages === "string") {
        updateFields.languages = languages
          .split(",")
          .map((lang) => lang.trim())
          .filter(Boolean);
      }
    }

    const parseJsonField = (field) => {
      if (!field) return field;
      if (typeof field === "string") {
        try {
          return JSON.parse(field);
        } catch {
          return field;
        }
      }
      return field;
    };

    if (facebook !== undefined) updateFields.facebook = parseJsonField(facebook);
    if (profileImageUrl !== undefined) updateFields.profileImage = profileImageUrl;
    if (pricing !== undefined) updateFields.pricing = parseJsonField(pricing);
    if (availability !== undefined) updateFields.availability = availability;
    if (work !== undefined) {
      updateFields.work = parseJsonField(work);
    } else if (pastWork !== undefined) {
      updateFields.work = parseJsonField(pastWork);
    }

    // Update User record if name or profileImage is updated
    if (name || profileImageUrl) {
      const userUpdate = {};
      if (name) userUpdate.name = String(name).trim();
      if (profileImageUrl) userUpdate.profileImage = profileImageUrl;
      await User.findByIdAndUpdate(userId, { $set: userUpdate });
    }

    const updatedProfile = await InfluencerProfile.findOneAndUpdate(
      { userId },
      { $set: updateFields },
      { new: true, upsert: true, runValidators: true },
    ).populate("userId", "name email profileImage role status");

    const profileComplete = checkIsProfileComplete(updatedProfile);

    return res.status(200).json({
      success: true,
      profileComplete,
      message: "Influencer profile updated successfully",
      data: updatedProfile,
    });
  } catch (error) {
    console.error("Error updating influencer profile:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while updating profile",
      error: error.message,
    });
  }
};

/**
 * @desc Get all verified / active influencers with their detailed profiles
 * @route GET /api/v1/influencer/all or GET /api/v1/influencer/verified or GET /api/v1/influencer/discover
 * @access Public / Authenticated
 */
export const getVerifiedInfluencers = async (req, res) => {
  try {
    const { category, verification } = req.query;

    // 1. Fetch all active influencer users
    const users = await User.find({ role: "influencer", status: "active" })
      .select("name email profileImage role status createdAt")
      .sort({ createdAt: -1 })
      .lean();

    const userIds = users.map((u) => u._id);

    // 2. Fetch all matching profiles
    const profileFilter = { userId: { $in: userIds } };
    if (verification) {
      profileFilter.verification = verification;
    }

    const profiles = await InfluencerProfile.find(profileFilter).lean();
    const profileMap = new Map();
    profiles.forEach((p) => {
      profileMap.set(p.userId.toString(), p);
    });

    // 3. Fetch connected Instagram accounts
    const igAccounts = await InstagramAccount.find({
      userId: { $in: userIds },
      isConnected: true,
    })
      .select("-accessToken")
      .lean();

    const igMap = new Map();
    igAccounts.forEach((ig) => {
      igMap.set(ig.userId.toString(), ig);
    });

    // 4. Fetch connected YouTube accounts
    const ytAccounts = await YoutubeAccount.find({
      userId: { $in: userIds },
      isConnected: true,
    }).lean();

    const ytMap = new Map();
    ytAccounts.forEach((yt) => {
      ytMap.set(yt.userId.toString(), yt);
    });

    // 5. Combine user info with profile data, Instagram, and YouTube accounts
    const combined = users.map((user) => {
      const p = profileMap.get(user._id.toString()) || {};
      const ig = igMap.get(user._id.toString());
      const yt = ytMap.get(user._id.toString());
      return {
        _id: p._id || user._id,
        id: p._id || user._id,
        userId: user,
        name: user.name,
        email: user.email,
        profileImage: p.profileImage || user.profileImage || "",
        bio: p.bio || "",
        category: Array.isArray(p.category)
          ? p.category
          : typeof p.category === "string" && p.category
          ? p.category.split(",").map((c) => c.trim()).filter(Boolean)
          : [],
        location: p.location || "",
        languages: Array.isArray(p.languages) ? p.languages : [],
        isInstagramConnected: Boolean(ig?.isConnected),
        instagramAccount: ig || null,
        instagram: {
          username: ig?.username || "",
          followers: ig?.followersCount ?? 0,
          avgViews: ig?.avgViews ?? ig?.insights?.avgViews ?? 0,
          engagementRate: ig?.engagementRate ?? ig?.insights?.engagementRate ?? 0,
          avgLikes: ig?.avgLikes ?? ig?.insights?.avgLikes ?? 0,
          avgComments: ig?.avgComments ?? ig?.insights?.avgComments ?? 0,
        },
        isYoutubeConnected: Boolean(yt?.isConnected),
        youtubeAccount: yt || null,
        youtube: yt
          ? {
              channel: yt.handle || yt.title || "",
              subscribers: yt.subscriberCount ?? 0,
              avgViews: yt.avgViews ?? 0,
              engagementRate: yt.engagementRate ?? 0,
              avgLikes: yt.avgLikes ?? 0,
              avgComments: yt.avgComments ?? 0,
              videoCount: yt.videoCount ?? 0,
              viewCount: yt.viewCount ?? 0,
            }
          : null,
        facebook: p.facebook || { followers: 0 },
        pricing: p.pricing || { post: 0, reel: 0, story: 0 },
        availability: p.availability !== undefined ? p.availability : true,
        verification: p.verification || "verified",
        work: Array.isArray(p.work) ? p.work : Array.isArray(p.pastWork) ? p.pastWork : [],
        createdAt: p.createdAt || user.createdAt,
      };
    });

    return res.status(200).json({
      success: true,
      count: combined.length,
      data: combined,
    });
  } catch (error) {
    console.error("Error in getVerifiedInfluencers:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch influencers",
      error: error.message,
    });
  }
};

/**
 * @desc Get single influencer profile by ID (userId or profileId)
 * @route GET /api/v1/influencer/:id or GET /api/v1/influencers/:id
 * @access Public / Authenticated
 */
export const getInfluencerById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid influencer ID format",
      });
    }

    // 1. Try finding InfluencerProfile by _id or by userId
    let profile = await InfluencerProfile.findById(id).populate("userId", "name email profileImage role status createdAt").lean();

    if (!profile) {
      profile = await InfluencerProfile.findOne({ userId: id }).populate("userId", "name email profileImage role status createdAt").lean();
    }

    // 2. Try finding User directly if profile wasn't found or userId wasn't populated
    let user = profile?.userId;
    if (!user || typeof user === "string") {
      const targetUserId = typeof user === "string" ? user : id;
      user = await User.findById(targetUserId).select("name email profileImage role status createdAt").lean();
    }

    if (!user && !profile) {
      return res.status(404).json({
        success: false,
        message: "Influencer creator not found",
      });
    }

    const p = profile || {};
    const userData = user || {};
    const targetUserId = userData._id || p.userId?._id || p.userId || id;

    // Fetch connected InstagramAccount
    const igAccount = await InstagramAccount.findOne({
      userId: targetUserId,
      isConnected: true,
    })
      .select("-accessToken")
      .lean();

    // Fetch connected YoutubeAccount
    const ytAccount = await YoutubeAccount.findOne({
      userId: targetUserId,
      isConnected: true,
    }).lean();

    const combined = {
      _id: p._id || userData._id,
      id: p._id || userData._id,
      userId: userData,
      name: userData.name || "Creator",
      email: userData.email || "",
      profileImage: p.profileImage || userData.profileImage || "",
      bio: p.bio || "",
      category: Array.isArray(p.category)
        ? p.category
        : typeof p.category === "string" && p.category
        ? p.category.split(",").map((c) => c.trim()).filter(Boolean)
        : [],
      location: p.location || "",
      languages: Array.isArray(p.languages) ? p.languages : [],
      isInstagramConnected: Boolean(igAccount?.isConnected),
      instagramAccount: igAccount || null,
      instagram: {
        username: igAccount?.username || "",
        followers: igAccount?.followersCount ?? 0,
        avgViews: igAccount?.avgViews ?? igAccount?.insights?.avgViews ?? 0,
        engagementRate: igAccount?.engagementRate ?? igAccount?.insights?.engagementRate ?? 0,
        avgLikes: igAccount?.avgLikes ?? igAccount?.insights?.avgLikes ?? 0,
        avgComments: igAccount?.avgComments ?? igAccount?.insights?.avgComments ?? 0,
      },
      isYoutubeConnected: Boolean(ytAccount?.isConnected),
      youtubeAccount: ytAccount || null,
      youtube: ytAccount
        ? {
            channel: ytAccount.handle || ytAccount.title || "",
            subscribers: ytAccount.subscriberCount ?? 0,
            avgViews: ytAccount.avgViews ?? 0,
            engagementRate: ytAccount.engagementRate ?? 0,
            avgLikes: ytAccount.avgLikes ?? 0,
            avgComments: ytAccount.avgComments ?? 0,
            videoCount: ytAccount.videoCount ?? 0,
            viewCount: ytAccount.viewCount ?? 0,
          }
        : null,
      facebook: p.facebook || { followers: 0 },
      pricing: p.pricing || { post: 0, reel: 0, story: 0 },
      availability: p.availability !== undefined ? p.availability : true,
      verification: p.verification || "verified",
      work: Array.isArray(p.work) ? p.work : Array.isArray(p.pastWork) ? p.pastWork : [],
      createdAt: p.createdAt || userData.createdAt,
    };

    return res.status(200).json({
      success: true,
      data: combined,
    });
  } catch (error) {
    console.error("Error in getInfluencerById:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch influencer profile",
      error: error.message,
    });
  }
};
