import mongoose from "mongoose";
import { Campaign } from "../models/campaign.model.js";
import { CampaignApplication } from "../models/campaignApplication.model.js";
import { BrandProfile } from "../models/brandProfile.model.js";
import { InfluencerProfile } from "../models/influencerProfile.model.js";
import { User } from "../models/user.model.js";
import { Collaboration } from "../models/collaboration.model.js";
import { InfluencerTask } from "../models/influencerTask.model.js";

/**
 * @desc Get all campaigns (with search, category, platform, pagination & brand details)
 * @route GET /api/v1/campaign or GET /api/v1/campaign/all
 * @access Public / Authenticated
 */
export const getAllCampaigns = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) {
      filter.status = status;
    }

    const campaigns = await Campaign.find(filter)
      .populate("brandId", "name email profileImage")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: campaigns.length,
      data: campaigns.map((camp) => ({
        ...camp,
        id: camp._id,
        title: camp.name,
      })),
    });
  } catch (error) {
    console.error("Error in getAllCampaigns:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch campaigns",
      error: error.message,
    });
  }
};

/**
 * @desc Get single campaign details by ID
 * @route GET /api/v1/campaign/:id
 * @access Public / Authenticated
 */
export const getCampaignById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid campaign ID",
      });
    }

    const campaign = await Campaign.findById(id)
      .populate({
        path: "brandId",
        select: "name email profileImage",
      })
      .lean();

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    // Attach BrandProfile
    let brandProfile = null;
    if (campaign.brandId?._id) {
      brandProfile = await BrandProfile.findOne({
        userId: campaign.brandId._id,
      }).lean();
    }

    // Fetch live applications for this campaign
    const rawApplications = await CampaignApplication.find({
      campaignId: id,
    })
      .populate("influencerId", "name email profileImage role status")
      .sort({ appliedAt: -1 })
      .lean();

    const influencerUserIds = rawApplications
      .map((app) => app.influencerId?._id || app.influencerId)
      .filter(Boolean);

    const influencerProfiles = await InfluencerProfile.find({
      userId: { $in: influencerUserIds },
    }).lean();

    const infProfileMap = new Map();
    influencerProfiles.forEach((ip) => {
      infProfileMap.set(ip.userId.toString(), ip);
    });

    const applications = rawApplications.map((app) => {
      const u = app.influencerId || {};
      const uId = u._id?.toString() || u.toString();
      const ip = infProfileMap.get(uId) || {};

      return {
        _id: app._id,
        id: app._id,
        influencer: {
          name: u.name || "Influencer",
          handle: ip.instagram?.username
            ? `@${ip.instagram.username}`
            : u.name
              ? `@${u.name.toLowerCase().replace(/\s+/g, "")}`
              : "@creator",
          avatar: ip.profileImage || u.profileImage || "",
          category: Array.isArray(ip.category)
            ? ip.category
            : ip.category
              ? [ip.category]
              : [],
          followers: ip.instagram?.followers
            ? `${Math.round(ip.instagram.followers / 1000)}K`
            : "—",
        },
        proposedPrice: app.proposedPrice || 0,
        status: app.status || "pending",
        pitch:
          app.message ||
          app.pitch ||
          "Ready to execute high-impact creator deliverable.",
        portfolioUrl: ip.instagram?.username
          ? `https://instagram.com/${ip.instagram.username}`
          : ip.youtube?.channel
            ? `https://youtube.com/${ip.youtube.channel}`
            : "",
        appliedAt: app.appliedAt || app.createdAt,
      };
    });

    // Fetch live tasks for this campaign
    const rawTasks = await InfluencerTask.find({
      campaignId: id,
    })
      .populate("influencerId", "name email profileImage")
      .sort({ createdAt: -1 })
      .lean();

    const tasks = rawTasks.map((t) => ({
      _id: t._id,
      id: t._id,
      influencerName: t.influencerId?.name || "Assigned Influencer",
      title: t.title || "Social Media Deliverable",
      platform: t.platform || "Instagram",
      submissions: Array.isArray(t.submissions) ? t.submissions : [],
      status: t.status || "pending",
      dueDate: t.dueDate,
      feedback: t.feedback || "",
      submitDate: t.submitDate || t.updatedAt,
      deliverables: t.deliverables || "",
    }));

    const enrichedCampaign = {
      ...campaign,
      id: campaign._id,
      title: campaign.name,
      brand_name:
        brandProfile?.companyName ||
        campaign.brandId?.name ||
        "Official Brand Sponsor",
      brandProfile,
      applications,
      tasks,
    };

    return res.status(200).json({
      success: true,
      data: enrichedCampaign,
    });
  } catch (error) {
    console.error("Error in getCampaignById:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch campaign details",
      error: error.message,
    });
  }
};

/**
 * @desc Create new campaign
 * @route POST /api/v1/campaign/create
 * @access Private (Brand)
 */
export const createCampaign = async (req, res) => {
  try {
    const brandId = req.user?._id;
    if (!brandId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const data = req.body?.payload || req.body;
    const {
      name,
      title,
      description,
      category,
      budget,
      platforms,
      platform,
      contentTypes,
      deliverables,
      requirements,
      targetAudience,
      startDate,
      endDate,
      timeline,
      applicationDeadline,
      deadline,
      status,
    } = data || {};

    const campaignName = (name || title || "").trim();
    if (!campaignName) {
      return res.status(400).json({
        success: false,
        message: "Campaign name is required",
      });
    }

    // Normalize platforms
    let normalizedPlatforms = [];
    if (Array.isArray(platforms)) {
      normalizedPlatforms = platforms.map((p) => p.trim()).filter(Boolean);
    } else if (typeof platforms === "string" && platforms.trim()) {
      normalizedPlatforms = platforms
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);
    } else if (platform && typeof platform === "string") {
      normalizedPlatforms = [platform.trim()];
    }

    // Normalize contentTypes
    let normalizedContentTypes = [];
    if (Array.isArray(contentTypes)) {
      normalizedContentTypes = contentTypes
        .map((c) => c.trim())
        .filter(Boolean);
    } else if (deliverables && typeof deliverables === "string") {
      normalizedContentTypes = [deliverables.trim()];
    }

    // Normalize budget
    let budgetObj = { min: 0, max: 0 };
    if (typeof budget === "number") {
      budgetObj = { min: budget, max: budget };
    } else if (budget && typeof budget === "object") {
      budgetObj = {
        min: Number(budget.min) || 0,
        max: Number(budget.max) || Number(budget.min) || 0,
      };
    }

    const newCampaign = await Campaign.create({
      brandId,
      name: campaignName,
      description: (description || "").trim(),
      category: (category || "General").trim(),
      budget: budgetObj,
      platforms: normalizedPlatforms,
      contentTypes: normalizedContentTypes,
      requirements: (requirements || deliverables || "").trim(),
      targetAudience: (targetAudience || "").trim(),
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate || timeline ? new Date(endDate || timeline) : undefined,
      applicationDeadline:
        applicationDeadline || deadline
          ? new Date(applicationDeadline || deadline)
          : undefined,
      status: status || "active",
    });

    return res.status(201).json({
      success: true,
      message: "Campaign created successfully",
      data: newCampaign,
    });
  } catch (error) {
    console.error("Error in createCampaign:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create campaign",
      error: error.message,
    });
  }
};

/**
 * @desc Update existing campaign
 * @route PUT/PATCH /api/v1/campaign/:id
 * @access Private (Brand Owner / Admin)
 */
export const updateCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid campaign ID",
      });
    }

    const campaign = await Campaign.findById(id);
    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    // Authorization check
    if (
      campaign.brandId.toString() !== userId.toString() &&
      req.user?.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You are not authorized to update this campaign",
      });
    }

    const data = req.body?.payload || req.body;
    const {
      name,
      title,
      description,
      category,
      budget,
      platforms,
      contentTypes,
      requirements,
      targetAudience,
      startDate,
      endDate,
      applicationDeadline,
      status,
    } = data;

    if (name || title) campaign.name = (name || title).trim();
    if (description !== undefined) campaign.description = description.trim();
    if (category !== undefined) campaign.category = category.trim();
    if (requirements !== undefined) campaign.requirements = requirements.trim();
    if (targetAudience !== undefined)
      campaign.targetAudience = targetAudience.trim();
    if (status !== undefined) campaign.status = status;
    if (startDate !== undefined)
      campaign.startDate = startDate ? new Date(startDate) : undefined;
    if (endDate !== undefined)
      campaign.endDate = endDate ? new Date(endDate) : undefined;
    if (applicationDeadline !== undefined) {
      campaign.applicationDeadline = applicationDeadline
        ? new Date(applicationDeadline)
        : undefined;
    }

    if (budget !== undefined) {
      if (typeof budget === "number") {
        campaign.budget = { min: budget, max: budget };
      } else if (typeof budget === "object") {
        campaign.budget = {
          min: Number(budget.min) || 0,
          max: Number(budget.max) || Number(budget.min) || 0,
        };
      }
    }

    if (platforms !== undefined) {
      campaign.platforms = Array.isArray(platforms)
        ? platforms
        : typeof platforms === "string"
          ? platforms
              .split(",")
              .map((p) => p.trim())
              .filter(Boolean)
          : [];
    }

    if (contentTypes !== undefined) {
      campaign.contentTypes = Array.isArray(contentTypes)
        ? contentTypes
        : typeof contentTypes === "string"
          ? contentTypes
              .split(",")
              .map((c) => c.trim())
              .filter(Boolean)
          : [];
    }

    const updatedCampaign = await campaign.save();

    return res.status(200).json({
      success: true,
      message: "Campaign updated successfully",
      data: updatedCampaign,
    });
  } catch (error) {
    console.error("Error in updateCampaign:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update campaign",
      error: error.message,
    });
  }
};

/**
 * @desc Delete a campaign
 * @route DELETE /api/v1/campaign/:id
 * @access Private (Brand Owner / Admin)
 */
export const deleteCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid campaign ID",
      });
    }

    const campaign = await Campaign.findById(id);
    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    if (
      campaign.brandId.toString() !== userId.toString() &&
      req.user?.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You are not authorized to delete this campaign",
      });
    }

    await Promise.all([
      Campaign.findByIdAndDelete(id),
      CampaignApplication.deleteMany({ campaignId: id }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Campaign deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteCampaign:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete campaign",
      error: error.message,
    });
  }
};

/**
 * @desc Get all campaigns created by authenticated Brand
 * @route GET /api/v1/campaign/my-campaigns
 * @access Private (Brand)
 */
export const getMyCampaigns = async (req, res) => {
  try {
    const brandId = req.user?._id;
    if (!brandId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const campaigns = await Campaign.find({ brandId })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: campaigns.length,
      data: campaigns.map((camp) => ({
        ...camp,
        id: camp._id,
        title: camp.name,
      })),
    });
  } catch (error) {
    console.error("Error in getMyCampaigns:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch brand campaigns",
      error: error.message,
    });
  }
};

/**
 * @desc Influencer applies to an open campaign
 * @route POST /api/v1/campaign/:id/apply
 * @access Private (Influencer)
 */
export const applyToCampaign = async (req, res) => {
  try {
    const influencerId = req.user?._id;
    const { id: campaignId } = req.params;

    if (!influencerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required to apply",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(campaignId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid campaign ID",
      });
    }

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign does not exist",
      });
    }

    if (campaign.status === "completed") {
      return res.status(400).json({
        success: false,
        message:
          "This campaign is completed and no longer accepting applications",
      });
    }

    // Check for existing application
    const existingApplication = await CampaignApplication.findOne({
      campaignId,
      influencerId,
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this campaign",
        data: existingApplication,
      });
    }

    const data = req.body?.payload || req.body;
    const {
      pitch,
      message,
      proposedDeliverables,
      proposed_deliverables,
      proposedPrice,
      proposed_price,
    } = data || {};

    const price = Number(
      proposedPrice !== undefined ? proposedPrice : proposed_price,
    );

    if (isNaN(price) || price <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid proposed price quote greater than 0.",
      });
    }

    const minBudget = Number(campaign.budget?.min) || 0;
    const maxBudget = Number(campaign.budget?.max) || 0;

    if (minBudget > 0 && price < minBudget) {
      return res.status(400).json({
        success: false,
        message: `Proposed price ($${price}) cannot be below the campaign minimum budget of $${minBudget}.`,
      });
    }

    if (maxBudget > 0 && price > maxBudget) {
      return res.status(400).json({
        success: false,
        message: `Proposed price ($${price}) cannot exceed the campaign maximum budget of $${maxBudget}.`,
      });
    }

    const application = await CampaignApplication.create({
      campaignId,
      influencerId,
      pitch: (pitch || message || "").trim(),
      message: (message || pitch || "").trim(),
      proposedDeliverables: (
        proposedDeliverables ||
        proposed_deliverables ||
        ""
      ).trim(),
      proposedPrice: price,
      status: "pending",
      appliedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully!",
      data: application,
    });
  } catch (error) {
    console.error("Error in applyToCampaign:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to apply for campaign",
      error: error.message,
    });
  }
};

/**
 * @desc Get all applications submitted by authenticated influencer
 * @route GET /api/v1/campaign/my-applications
 * @access Private (Influencer)
 */
export const getMyApplications = async (req, res) => {
  try {
    const influencerId = req.user?._id;
    if (!influencerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const applications = await CampaignApplication.find({ influencerId })
      .populate({
        path: "campaignId",
        populate: {
          path: "brandId",
          select: "name email profileImage",
        },
      })
      .sort({ appliedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: applications.length,
      data: applications.map((app) => ({
        ...app,
        id: app._id,
        campaign: app.campaignId
          ? {
              ...app.campaignId,
              id: app.campaignId._id,
              title: app.campaignId.name,
            }
          : null,
      })),
    });
  } catch (error) {
    console.error("Error in getMyApplications:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch your applications",
      error: error.message,
    });
  }
};

/**
 * @desc Get all applications for all campaigns created by the authenticated brand
 * @route GET /api/v1/campaign/brand/applications
 * @access Private (Brand)
 */
export const getBrandApplications = async (req, res) => {
  try {
    const brandId = req.user?._id;
    const userRole = req.user?.role;
    if (!brandId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    let campaignFilter = {};
    if (userRole === "admin") {
      if (req.query.brandId && mongoose.Types.ObjectId.isValid(req.query.brandId)) {
        campaignFilter.brandId = req.query.brandId;
      }
      if (req.query.campaignId && mongoose.Types.ObjectId.isValid(req.query.campaignId)) {
        campaignFilter._id = req.query.campaignId;
      }
    } else {
      campaignFilter.brandId = brandId;
      if (req.query.campaignId && mongoose.Types.ObjectId.isValid(req.query.campaignId)) {
        campaignFilter._id = req.query.campaignId;
      }
    }

    // 1. Find all campaigns owned by this brand (or matching admin filter)
    const brandCampaigns = await Campaign.find(campaignFilter)
      .select("_id name category budget platforms status description")
      .lean();
    const campaignIds = brandCampaigns.map((c) => c._id);

    if (campaignIds.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
    }

    const applicationFilter = {
      campaignId: { $in: campaignIds },
    };
    if (req.query.status) {
      applicationFilter.status = req.query.status;
    }

    // 2. Find all applications for these campaigns
    const applications = await CampaignApplication.find(applicationFilter)
      .populate({
        path: "influencerId",
        select: "name email profileImage role status",
      })
      .populate({
        path: "campaignId",
        select: "name category budget platforms status description",
      })
      .sort({ appliedAt: -1, createdAt: -1 })
      .lean();

    const influencerUserIds = applications
      .map((a) => a.influencerId?._id || a.influencerId)
      .filter(Boolean);

    let infProfileMap = new Map();
    try {
      const influencerProfiles = await InfluencerProfile.find({
        userId: { $in: influencerUserIds },
      }).lean();

      influencerProfiles.forEach((ip) => {
        if (ip && ip.userId) {
          infProfileMap.set(ip.userId.toString(), ip);
        }
      });
    } catch (profileErr) {
      console.warn("Could not fetch influencer profiles for applications:", profileErr.message);
    }

    return res.status(200).json({
      success: true,
      count: applications.length,
      data: applications.map((app) => {
        const infId =
          app.influencerId?._id?.toString() || app.influencerId?.toString();
        const infProfile = infId ? infProfileMap.get(infId) || null : null;

        const influencerData = app.influencerId
          ? {
              ...app.influencerId,
              id: app.influencerId._id?.toString() || app.influencerId.id,
              _id: app.influencerId._id?.toString() || app.influencerId.id,
              name: app.influencerId.name || "Creator",
              email: app.influencerId.email || "",
              profileImage:
                app.influencerId.profileImage ||
                infProfile?.profileImage ||
                "",
              category: infProfile?.category || [],
              bio: infProfile?.bio || "",
            }
          : {
              name: "Creator",
              email: "",
              profileImage: infProfile?.profileImage || "",
              category: infProfile?.category || [],
              bio: infProfile?.bio || "",
            };

        const campaignObj = app.campaignId
          ? {
              ...app.campaignId,
              id: app.campaignId._id?.toString() || app.campaignId.id,
              _id: app.campaignId._id?.toString() || app.campaignId.id,
              title: app.campaignId.name || "Campaign",
              name: app.campaignId.name || "Campaign",
            }
          : null;

        return {
          ...app,
          id: app._id?.toString() || app.id,
          _id: app._id?.toString() || app.id,
          influencerId: influencerData,
          influencer: influencerData,
          influencerProfile: infProfile,
          campaignId: campaignObj,
          campaign: campaignObj,
        };
      }),
    });
  } catch (error) {
    console.error("Error in getBrandApplications:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch brand applications",
      error: error.message,
    });
  }
};

/**
 * @desc Get all applications for a specific campaign
 * @route GET /api/v1/campaign/:id/applications
 * @access Private (Brand Owner / Admin)
 */
export const getCampaignApplications = async (req, res) => {
  try {
    const { id: campaignId } = req.params;
    const userId = req.user?._id;

    if (!mongoose.Types.ObjectId.isValid(campaignId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid campaign ID",
      });
    }

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    if (
      campaign.brandId.toString() !== userId.toString() &&
      req.user?.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Forbidden: You are not authorized to view applications for this campaign",
      });
    }

    const applications = await CampaignApplication.find({ campaignId })
      .populate({
        path: "influencerId",
        select: "name email profileImage role",
      })
      .sort({ appliedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: applications.length,
      data: applications.map((app) => ({
        ...app,
        id: app._id,
      })),
    });
  } catch (error) {
    console.error("Error in getCampaignApplications:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch campaign applications",
      error: error.message,
    });
  }
};

/**
 * @desc Update application status (shortlist, accept, reject)
 * @route PATCH /api/v1/campaign/application/:applicationId/status
 * @access Private (Brand)
 */
export const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status, rejectionReason, reason, feedback } = req.body;
    const userId = req.user?._id;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const validStatuses = [
      "pending",
      "shortlisted",
      "accepted",
      "rejected",
      "withdrawn",
    ];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(", ")}`,
      });
    }

    const application =
      await CampaignApplication.findById(applicationId).populate("campaignId");
    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const isBrand =
      application.campaignId?.brandId?.toString() === userId.toString();
    const isApplicant =
      application.influencerId?.toString() === userId.toString();
    const isAdmin = req.user?.role === "admin";

    if (!isBrand && !isAdmin && (!isApplicant || status !== "withdrawn")) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You are not authorized to update this application",
      });
    }

    application.status = status;

    if (status === "rejected") {
      const parsedReason = (rejectionReason || reason || feedback || "").trim();
      if (parsedReason) {
        application.rejectionReason = parsedReason;
      }
      application.rejectedAt = new Date();
    } else if (status === "accepted" || status === "shortlisted") {
      // Clear rejection reason if re-evaluated or accepted
      application.rejectionReason = "";
      application.rejectedAt = null;
    }

    await application.save();

    let collaboration = null;

    // When application is accepted/approved, automatically start a collaboration
    if (status === "accepted") {
      const campaignId = application.campaignId?._id || application.campaignId;
      const brandId = application.campaignId?.brandId || userId;
      const influencerId = application.influencerId;
      const agreedAmount = application.proposedPrice || 0;
      const campaignEndDate = application.campaignId?.endDate;

      collaboration = await Collaboration.findOne({
        applicationId: application._id,
      });

      if (!collaboration) {
        collaboration = await Collaboration.create({
          campaignId,
          brandId,
          influencerId,
          applicationId: application._id,
          agreedAmount,
          startDate: new Date(),
          endDate: campaignEndDate || undefined,
          status: "active",
        });

        // Automatically create an initial deliverable task from the application pitch / proposed deliverables
        const taskTitle =
          application.proposedDeliverables ||
          (application.campaignId?.name
            ? `Deliverables for ${application.campaignId.name}`
            : "Campaign Deliverables");

        await InfluencerTask.create({
          influencerId,
          collaborationId: collaboration._id,
          taskDetails: {
            title: taskTitle,
            description:
              application.pitch ||
              application.message ||
              `Agreed campaign deliverables: ${taskTitle}`,
            deliverableType:
              application.campaignId?.contentTypes?.[0] ||
              "Campaign Deliverable",
            platform: application.campaignId?.platforms?.[0] || "Instagram",
            dueDate: campaignEndDate || null,
            status: "pending",
          },
        });
      } else if (
        collaboration.status !== "active" &&
        collaboration.status !== "completed"
      ) {
        collaboration.status = "active";
        await collaboration.save();
      }
    } else if (status === "rejected" || status === "withdrawn") {
      // If application was rejected/withdrawn, update any linked active collaboration
      const existingCollab = await Collaboration.findOne({
        applicationId: application._id,
      });
      if (existingCollab && existingCollab.status === "active") {
        existingCollab.status =
          status === "withdrawn" ? "cancelled" : "rejected";
        await existingCollab.save();
        collaboration = existingCollab;
      }
    }

    return res.status(200).json({
      success: true,
      message:
        status === "accepted"
          ? "Application accepted and collaboration started successfully!"
          : `Application status updated to ${status}`,
      data: application,
      collaboration,
    });
  } catch (error) {
    console.error("Error in updateApplicationStatus:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update application status",
      error: error.message,
    });
  }
};

export const getActiveCampaign = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ status: "active" })
      .populate("brandId", "name email profileImage")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: campaigns.length,
      data: campaigns.map((camp) => ({
        ...camp,
        id: camp._id,
        title: camp.name,
      })),
    });
  } catch (error) {
    console.error("Error in getActiveCampaign:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch active campaigns",
      error: error.message,
    });
  }
};
