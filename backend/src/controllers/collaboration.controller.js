import mongoose from "mongoose";
import { Collaboration } from "../models/collaboration.model.js";
import { Campaign } from "../models/campaign.model.js";
import { CampaignApplication } from "../models/campaignApplication.model.js";
import { User } from "../models/user.model.js";
import { BrandProfile } from "../models/brandProfile.model.js";
import { InfluencerProfile } from "../models/influencerProfile.model.js";
import { InfluencerTask } from "../models/influencerTask.model.js";

/**
 * @desc Create a new collaboration
 * @route POST /api/v1/collaborations
 * @access Private (Brand / Admin)
 */
export const createCollaboration = async (req, res) => {
  try {
    const userId = req.user?._id;
    const {
      campaignId,
      brandId: inputBrandId,
      influencerId: inputInfluencerId,
      applicationId,
      agreedAmount,
      startDate,
      endDate,
      status,
    } = req.body;

    let targetCampaignId = campaignId;
    let targetBrandId = inputBrandId || userId;
    let targetInfluencerId = inputInfluencerId;
    let targetAgreedAmount = agreedAmount !== undefined ? Number(agreedAmount) : 0;

    // If applicationId is provided, enrich from application if fields are missing
    if (applicationId) {
      if (!mongoose.Types.ObjectId.isValid(applicationId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid applicationId format",
        });
      }

      const application = await CampaignApplication.findById(applicationId).populate("campaignId");
      if (application) {
        if (!targetCampaignId && application.campaignId) {
          targetCampaignId = application.campaignId._id;
        }
        if (!targetInfluencerId && application.influencerId) {
          targetInfluencerId = application.influencerId;
        }
        if (application.campaignId?.brandId && (!inputBrandId || req.user?.role !== "brand")) {
          targetBrandId = application.campaignId.brandId;
        }
        if (agreedAmount === undefined && application.proposedPrice) {
          targetAgreedAmount = application.proposedPrice;
        }

        // Auto mark application as accepted if not already
        if (application.status !== "accepted") {
          application.status = "accepted";
          await application.save();
        }
      }
    }

    // Validations
    if (!targetCampaignId) {
      return res.status(400).json({
        success: false,
        message: "campaignId is required",
      });
    }
    if (!targetBrandId) {
      return res.status(400).json({
        success: false,
        message: "brandId is required",
      });
    }
    if (!targetInfluencerId) {
      return res.status(400).json({
        success: false,
        message: "influencerId is required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(targetCampaignId) ||
      !mongoose.Types.ObjectId.isValid(targetBrandId) ||
      !mongoose.Types.ObjectId.isValid(targetInfluencerId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid ObjectId provided for campaign, brand, or influencer",
      });
    }

    // Verify Campaign exists
    const campaign = await Campaign.findById(targetCampaignId);
    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    // Verify Influencer exists
    const influencer = await User.findById(targetInfluencerId);
    if (!influencer) {
      return res.status(404).json({
        success: false,
        message: "Influencer user not found",
      });
    }

    // Create Collaboration
    const newCollaboration = await Collaboration.create({
      campaignId: targetCampaignId,
      brandId: targetBrandId,
      influencerId: targetInfluencerId,
      applicationId: applicationId || undefined,
      agreedAmount: targetAgreedAmount,
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: endDate ? new Date(endDate) : undefined,
      status: status || "active",
    });

    const populatedCollaboration = await Collaboration.findById(newCollaboration._id)
      .populate("campaignId", "name category budget platforms status description")
      .populate("brandId", "name email profileImage role")
      .populate("influencerId", "name email profileImage role")
      .populate("applicationId", "message proposedPrice proposedDeliverables status");

    return res.status(201).json({
      success: true,
      message: "Collaboration created successfully",
      data: populatedCollaboration,
    });
  } catch (error) {
    console.error("Error in createCollaboration:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create collaboration",
      error: error.message,
    });
  }
};

/**
 * @desc Get all collaborations (with filters: status, campaignId, brandId, influencerId)
 * @route GET /api/v1/collaborations
 * @access Authenticated
 */
export const getAllCollaborations = async (req, res) => {
  try {
    const { status, campaignId, brandId, influencerId } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }
    if (campaignId) {
      if (!mongoose.Types.ObjectId.isValid(campaignId)) {
        return res.status(400).json({ success: false, message: "Invalid campaignId" });
      }
      filter.campaignId = campaignId;
    }
    if (brandId) {
      if (!mongoose.Types.ObjectId.isValid(brandId)) {
        return res.status(400).json({ success: false, message: "Invalid brandId" });
      }
      filter.brandId = brandId;
    }
    if (influencerId) {
      if (!mongoose.Types.ObjectId.isValid(influencerId)) {
        return res.status(400).json({ success: false, message: "Invalid influencerId" });
      }
      filter.influencerId = influencerId;
    }

    const collaborations = await Collaboration.find(filter)
      .populate("campaignId", "name category budget platforms status description")
      .populate("brandId", "name email profileImage")
      .populate("influencerId", "name email profileImage")
      .populate("applicationId", "message proposedPrice proposedDeliverables status")
      .sort({ createdAt: -1 })
      .lean();

    // Fetch related profiles for brands and influencers to enrich details
    const brandUserIds = collaborations
      .map((c) => c.brandId?._id || c.brandId)
      .filter(Boolean);
    const influencerUserIds = collaborations
      .map((c) => c.influencerId?._id || c.influencerId)
      .filter(Boolean);

    const [brandProfiles, influencerProfiles] = await Promise.all([
      BrandProfile.find({ userId: { $in: brandUserIds } }).lean(),
      InfluencerProfile.find({ userId: { $in: influencerUserIds } }).lean(),
    ]);

    const brandProfileMap = new Map();
    brandProfiles.forEach((bp) => brandProfileMap.set(bp.userId.toString(), bp));

    const infProfileMap = new Map();
    influencerProfiles.forEach((ip) => infProfileMap.set(ip.userId.toString(), ip));

    const enrichedCollaborations = collaborations.map((collab) => {
      const bId = collab.brandId?._id?.toString() || collab.brandId?.toString();
      const infId = collab.influencerId?._id?.toString() || collab.influencerId?.toString();

      return {
        ...collab,
        id: collab._id,
        brandProfile: bId ? brandProfileMap.get(bId) || null : null,
        influencerProfile: infId ? infProfileMap.get(infId) || null : null,
      };
    });

    return res.status(200).json({
      success: true,
      count: enrichedCollaborations.length,
      data: enrichedCollaborations,
    });
  } catch (error) {
    console.error("Error in getAllCollaborations:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch collaborations",
      error: error.message,
    });
  }
};

/**
 * @desc Get collaborations for current logged-in user (Brand or Influencer)
 * @route GET /api/v1/collaborations/my-collaborations
 * @access Private
 */
export const getMyCollaborations = async (req, res) => {
  try {
    const userId = req.user?._id;
    const userRole = req.user?.role;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Authentication required",
      });
    }

    const { status, campaignId } = req.query;
    const filter = {};

    if (userRole === "brand") {
      filter.brandId = userId;
    } else if (userRole === "influencer") {
      filter.influencerId = userId;
    } else if (userRole === "admin") {
      // Admins can see all, or filter by query
      if (req.query.brandId) filter.brandId = req.query.brandId;
      if (req.query.influencerId) filter.influencerId = req.query.influencerId;
    } else {
      // Default: match either brandId or influencerId
      filter.$or = [{ brandId: userId }, { influencerId: userId }];
    }

    if (status) {
      filter.status = status;
    }
    if (campaignId && mongoose.Types.ObjectId.isValid(campaignId)) {
      filter.campaignId = campaignId;
    }

    const collaborations = await Collaboration.find(filter)
      .populate("campaignId", "name category budget platforms contentTypes requirements status description")
      .populate("brandId", "name email profileImage role")
      .populate("influencerId", "name email profileImage role")
      .populate("applicationId", "message proposedPrice proposedDeliverables status")
      .sort({ createdAt: -1 })
      .lean();

    // Fetch related profiles for brands and influencers to enrich details
    const brandUserIds = collaborations
      .map((c) => c.brandId?._id || c.brandId)
      .filter(Boolean);
    const influencerUserIds = collaborations
      .map((c) => c.influencerId?._id || c.influencerId)
      .filter(Boolean);

    const [brandProfiles, influencerProfiles] = await Promise.all([
      BrandProfile.find({ userId: { $in: brandUserIds } }).lean(),
      InfluencerProfile.find({ userId: { $in: influencerUserIds } }).lean(),
    ]);

    const brandProfileMap = new Map();
    brandProfiles.forEach((bp) => brandProfileMap.set(bp.userId.toString(), bp));

    const infProfileMap = new Map();
    influencerProfiles.forEach((ip) => infProfileMap.set(ip.userId.toString(), ip));

    // Fetch tasks for these collaborations to include influencer work uploads
    const collabIds = collaborations.map((c) => c._id);
    const allTasks = await InfluencerTask.find({ collaborationId: { $in: collabIds } }).lean();

    const tasksByCollab = {};
    allTasks.forEach((t) => {
      const cId = t.collaborationId.toString();
      if (!tasksByCollab[cId]) tasksByCollab[cId] = [];
      tasksByCollab[cId].push(t);
    });

    return res.status(200).json({
      success: true,
      count: collaborations.length,
      data: collaborations.map((collab) => {
        const bId = collab.brandId?._id?.toString() || collab.brandId?.toString();
        const infId = collab.influencerId?._id?.toString() || collab.influencerId?.toString();
        const infProfile = infId ? infProfileMap.get(infId) || null : null;
        const bProfile = bId ? brandProfileMap.get(bId) || null : null;

        const influencerData = collab.influencerId
          ? {
              ...collab.influencerId,
              profileImage:
                collab.influencerId.profileImage ||
                infProfile?.profileImage ||
                "",
            }
          : null;

        return {
          ...collab,
          id: collab._id,
          influencerId: influencerData,
          brandProfile: bProfile,
          influencerProfile: infProfile,
          tasks: tasksByCollab[collab._id.toString()] || [],
        };
      }),
    });
  } catch (error) {
    console.error("Error in getMyCollaborations:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch your collaborations",
      error: error.message,
    });
  }
};

/**
 * @desc Get single collaboration details by ID (including tasks and profiles)
 * @route GET /api/v1/collaborations/:id
 * @access Authenticated
 */
export const getCollaborationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collaboration ID",
      });
    }

    const collaboration = await Collaboration.findById(id)
      .populate("campaignId")
      .populate("brandId", "name email profileImage role")
      .populate("influencerId", "name email profileImage role")
      .populate("applicationId")
      .lean();

    if (!collaboration) {
      return res.status(404).json({
        success: false,
        message: "Collaboration not found",
      });
    }

    // Attach BrandProfile if available
    let brandProfile = null;
    if (collaboration.brandId?._id) {
      brandProfile = await BrandProfile.findOne({
        userId: collaboration.brandId._id,
      }).lean();
    }

    // Attach InfluencerProfile if available
    let influencerProfile = null;
    if (collaboration.influencerId?._id) {
      influencerProfile = await InfluencerProfile.findOne({
        userId: collaboration.influencerId._id,
      }).lean();
    }

    // Fetch related tasks for this collaboration
    const tasks = await InfluencerTask.find({ collaborationId: id })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: {
        ...collaboration,
        id: collaboration._id,
        brandProfile,
        influencerProfile,
        tasks,
      },
    });
  } catch (error) {
    console.error("Error in getCollaborationById:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch collaboration",
      error: error.message,
    });
  }
};

/**
 * @desc Get all collaborations for a specific campaign
 * @route GET /api/v1/collaborations/campaign/:campaignId
 * @access Authenticated
 */
export const getCollaborationsByCampaignId = async (req, res) => {
  try {
    const { campaignId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(campaignId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid campaign ID",
      });
    }

    const collaborations = await Collaboration.find({ campaignId })
      .populate("brandId", "name email profileImage")
      .populate("influencerId", "name email profileImage")
      .populate("applicationId", "message proposedPrice proposedDeliverables status")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: collaborations.length,
      data: collaborations.map((collab) => ({
        ...collab,
        id: collab._id,
      })),
    });
  } catch (error) {
    console.error("Error in getCollaborationsByCampaignId:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch campaign collaborations",
      error: error.message,
    });
  }
};

/**
 * @desc Update collaboration details
 * @route PUT/PATCH /api/v1/collaborations/:id
 * @access Private (Brand / Admin / Assigned Influencer)
 */
export const updateCollaboration = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collaboration ID",
      });
    }

    const collaboration = await Collaboration.findById(id);
    if (!collaboration) {
      return res.status(404).json({
        success: false,
        message: "Collaboration not found",
      });
    }

    // Authorization check
    const isBrand = collaboration.brandId?.toString() === userId?.toString();
    const isInfluencer = collaboration.influencerId?.toString() === userId?.toString();
    const isAdmin = req.user?.role === "admin";

    if (!isBrand && !isInfluencer && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You are not authorized to update this collaboration",
      });
    }

    const {
      agreedAmount,
      finalAmount,
      finalPrice,
      completionNotes,
      completedAt,
      startDate,
      endDate,
      status,
      campaignId,
      influencerId,
      brandId,
    } = req.body;

    if (agreedAmount !== undefined) collaboration.agreedAmount = Number(agreedAmount);
    if (finalAmount !== undefined) {
      collaboration.finalAmount = Number(finalAmount);
    } else if (finalPrice !== undefined) {
      collaboration.finalAmount = Number(finalPrice);
    }
    if (completionNotes !== undefined) collaboration.completionNotes = String(completionNotes).trim();
    if (completedAt !== undefined) collaboration.completedAt = new Date(completedAt);

    if (startDate !== undefined) collaboration.startDate = new Date(startDate);
    if (endDate !== undefined) collaboration.endDate = new Date(endDate);
    if (status !== undefined) {
      const validStatuses = [
        "active",
        "submitted",
        "approved",
        "completed",
        "rejected",
        "cancelled",
      ];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
        });
      }
      collaboration.status = status;
      if (status === "completed" && !collaboration.completedAt) {
        collaboration.completedAt = new Date();
        if (collaboration.finalAmount === undefined || collaboration.finalAmount === null) {
          collaboration.finalAmount = collaboration.agreedAmount || 0;
        }
      }
    }

    if (req.body.paymentStatus !== undefined) {
      const validPaymentStatuses = ["pending", "in_escrow", "released", "paid", "refunded"];
      if (!validPaymentStatuses.includes(req.body.paymentStatus)) {
        return res.status(400).json({
          success: false,
          message: `Invalid paymentStatus. Must be one of: ${validPaymentStatuses.join(", ")}`,
        });
      }
      collaboration.paymentStatus = req.body.paymentStatus;
      if (req.body.paymentStatus === "paid" || req.body.paymentStatus === "released") {
        if (!collaboration.paidAt) collaboration.paidAt = new Date();
      }
    }

    if (isAdmin) {
      if (campaignId && mongoose.Types.ObjectId.isValid(campaignId)) {
        collaboration.campaignId = campaignId;
      }
      if (influencerId && mongoose.Types.ObjectId.isValid(influencerId)) {
        collaboration.influencerId = influencerId;
      }
      if (brandId && mongoose.Types.ObjectId.isValid(brandId)) {
        collaboration.brandId = brandId;
      }
    }

    await collaboration.save();

    const updatedCollaboration = await Collaboration.findById(id)
      .populate("campaignId", "name category budget platforms status description")
      .populate("brandId", "name email profileImage")
      .populate("influencerId", "name email profileImage")
      .populate("applicationId");

    return res.status(200).json({
      success: true,
      message: "Collaboration updated successfully",
      data: updatedCollaboration,
    });
  } catch (error) {
    console.error("Error in updateCollaboration:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update collaboration",
      error: error.message,
    });
  }
};

/**
 * @desc Update collaboration status specifically
 * @route PATCH /api/v1/collaborations/:id/status
 * @access Private
 */
export const updateCollaborationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, finalAmount, finalPrice, completionNotes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collaboration ID",
      });
    }

    const validStatuses = [
      "active",
      "submitted",
      "approved",
      "completed",
      "rejected",
      "cancelled",
    ];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(", ")}`,
      });
    }

    const collaboration = await Collaboration.findById(id);
    if (!collaboration) {
      return res.status(404).json({
        success: false,
        message: "Collaboration not found",
      });
    }

    collaboration.status = status;

    if (status === "completed") {
      collaboration.completedAt = new Date();
      const targetFinal = finalAmount !== undefined ? finalAmount : finalPrice;
      if (targetFinal !== undefined && targetFinal !== null && !isNaN(Number(targetFinal))) {
        collaboration.finalAmount = Math.max(0, Number(targetFinal));
      } else if (collaboration.finalAmount === undefined || collaboration.finalAmount === null) {
        collaboration.finalAmount = collaboration.agreedAmount || 0;
      }
      if (completionNotes !== undefined) {
        collaboration.completionNotes = String(completionNotes).trim();
      }
    } else {
      // If status is changed and a final price is also specified explicitly
      const targetFinal = finalAmount !== undefined ? finalAmount : finalPrice;
      if (targetFinal !== undefined && targetFinal !== null && !isNaN(Number(targetFinal))) {
        collaboration.finalAmount = Math.max(0, Number(targetFinal));
      }
      if (completionNotes !== undefined) {
        collaboration.completionNotes = String(completionNotes).trim();
      }
    }

    await collaboration.save();

    const updatedCollaboration = await Collaboration.findById(id)
      .populate("campaignId", "name category budget platforms status")
      .populate("brandId", "name email profileImage")
      .populate("influencerId", "name email profileImage");

    return res.status(200).json({
      success: true,
      message: `Collaboration status updated to '${status}' successfully`,
      data: updatedCollaboration,
    });
  } catch (error) {
    console.error("Error in updateCollaborationStatus:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update collaboration status",
      error: error.message,
    });
  }
};

/**
 * @desc Get collaboration statistics / overview for the user
 * @route GET /api/v1/collaborations/stats/overview
 * @access Private
 */
export const getCollaborationStats = async (req, res) => {
  try {
    const userId = req.user?._id;
    const userRole = req.user?.role;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const filter = {};
    if (userRole === "brand") {
      filter.brandId = userId;
    } else if (userRole === "influencer") {
      filter.influencerId = userId;
    }

    const collaborations = await Collaboration.find(filter).lean();

    const stats = {
      total: collaborations.length,
      active: collaborations.filter((c) => c.status === "active").length,
      submitted: collaborations.filter((c) => c.status === "submitted").length,
      approved: collaborations.filter((c) => c.status === "approved").length,
      completed: collaborations.filter((c) => c.status === "completed").length,
      rejected: collaborations.filter((c) => c.status === "rejected").length,
      cancelled: collaborations.filter((c) => c.status === "cancelled").length,
      totalAgreedAmount: collaborations.reduce(
        (sum, c) => sum + (c.agreedAmount || 0),
        0,
      ),
      totalFinalAmount: collaborations.reduce(
        (sum, c) => sum + (c.finalAmount !== undefined && c.finalAmount !== null ? c.finalAmount : (c.agreedAmount || 0)),
        0,
      ),
    };

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Error in getCollaborationStats:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch collaboration stats",
      error: error.message,
    });
  }
};

/**
 * @desc Delete collaboration
 * @route DELETE /api/v1/collaborations/:id
 * @access Private (Brand Owner / Admin)
 */
export const deleteCollaboration = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collaboration ID",
      });
    }

    const collaboration = await Collaboration.findById(id);
    if (!collaboration) {
      return res.status(404).json({
        success: false,
        message: "Collaboration not found",
      });
    }

    if (
      collaboration.brandId.toString() !== userId.toString() &&
      req.user?.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You are not authorized to delete this collaboration",
      });
    }

    await Collaboration.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Collaboration deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteCollaboration:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete collaboration",
      error: error.message,
    });
  }
};

/**
 * @desc Release payment for a collaboration (Brand pays creator)
 * @route POST /api/v1/collaborations/:id/release-payment
 * @access Private (Brand / Admin)
 */
export const releaseCollaborationPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collaboration ID",
      });
    }

    const collaboration = await Collaboration.findById(id);
    if (!collaboration) {
      return res.status(404).json({
        success: false,
        message: "Collaboration not found",
      });
    }

    // Check authorization: Must be brand owner or admin
    if (
      collaboration.brandId.toString() !== userId.toString() &&
      req.user?.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Only the brand partner can release payment for this collaboration",
      });
    }

    collaboration.paymentStatus = "released";
    collaboration.paidAt = new Date();
    await collaboration.save();

    const updatedCollab = await Collaboration.findById(id)
      .populate("campaignId", "name title category budget platforms status description")
      .populate("brandId", "name email profileImage")
      .populate("influencerId", "name email profileImage")
      .populate("applicationId");

    return res.status(200).json({
      success: true,
      message: "Payment successfully released to creator",
      data: updatedCollab,
    });
  } catch (error) {
    console.error("Error in releaseCollaborationPayment:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to release payment",
      error: error.message,
    });
  }
};

