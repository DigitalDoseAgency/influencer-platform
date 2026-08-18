import mongoose from "mongoose";
import { InfluencerTask } from "../models/influencerTask.model.js";
import { Collaboration } from "../models/collaboration.model.js";
import { User } from "../models/user.model.js";

/**
 * @desc Create a new Influencer Task (supporting single or multi-platform deliverables)
 * @route POST /api/v1/influencer-tasks
 * @access Authenticated (Brand / Admin / Influencer)
 */
export const createInfluencerTask = async (req, res) => {
  try {
    const userId = req.user?._id;
    const userRole = req.user?.role;

    const {
      campaignId,
      influencerId,
      collaborationId,
      task,
      taskDetails,
      title,
      url,
      submissionUrl,
      platform,
      submissions,
      status,
      submitDate,
      feedback,
    } = req.body;

    // Validate collaborationId
    if (!collaborationId) {
      return res.status(400).json({
        success: false,
        message: "Collaboration ID is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(collaborationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collaboration ID format",
      });
    }

    // Verify collaboration exists
    const collaboration = await Collaboration.findById(collaborationId);
    if (!collaboration) {
      return res.status(404).json({
        success: false,
        message: "Collaboration not found",
      });
    }

    // Influencers can only create/submit tasks for their own collaborations
    if (userRole === "influencer") {
      if (collaboration.influencerId.toString() !== userId.toString()) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: You can only submit deliverable tasks for your own collaborations.",
        });
      }
    }

    // Determine influencerId
    const targetInfluencerId = influencerId || collaboration.influencerId;
    if (!targetInfluencerId) {
      return res.status(400).json({
        success: false,
        message: "Influencer ID is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(targetInfluencerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid influencer ID format",
      });
    }

    // Resolve campaignId
    const targetCampaignId =
      campaignId || collaboration.campaignId?._id || collaboration.campaignId;

    // Resolve title
    const resolvedTitle =
      task?.title ||
      taskDetails?.title ||
      title ||
      "Campaign Deliverable";

    // Resolve submissions array (support multiple platforms + URLs)
    let resolvedSubmissions = [];
    if (Array.isArray(task?.submissions) && task.submissions.length > 0) {
      resolvedSubmissions = task.submissions.filter((s) => s && (s.url || s.platform));
    } else if (Array.isArray(submissions) && submissions.length > 0) {
      resolvedSubmissions = submissions.filter((s) => s && (s.url || s.platform));
    } else {
      const singleUrl =
        task?.url ||
        task?.submissionUrl ||
        taskDetails?.url ||
        taskDetails?.submissionUrl ||
        url ||
        submissionUrl ||
        "";

      const singlePlatform =
        task?.platform ||
        taskDetails?.platform ||
        platform ||
        "";

      if (singleUrl.trim() || singlePlatform.trim()) {
        resolvedSubmissions = [{ platform: singlePlatform, url: singleUrl.trim() }];
      }
    }

    const firstValidUrl = resolvedSubmissions.find((s) => s.url && s.url.trim())?.url || "";
    const firstValidPlatform = resolvedSubmissions.find((s) => s.platform && s.platform.trim())?.platform || "";
    const isSubmitted = Boolean(firstValidUrl.trim());

    const finalStatus =
      status || (isSubmitted ? "submitted" : "pending");

    const finalSubmitDate = isSubmitted
      ? (submitDate ? new Date(submitDate) : new Date())
      : null;

    const newTask = await InfluencerTask.create({
      campaignId: targetCampaignId,
      influencerId: targetInfluencerId,
      collaborationId,
      task: {
        title: resolvedTitle,
        submissions: resolvedSubmissions,
        url: firstValidUrl,
        platform: firstValidPlatform,
      },
      status: finalStatus,
      submitDate: finalSubmitDate,
      feedback: feedback || "",
    });

    // Update parent collaboration status to 'submitted' if a deliverable is uploaded
    if (isSubmitted && collaboration.status === "active") {
      collaboration.status = "submitted";
      await collaboration.save();
    }

    const populatedTask = await InfluencerTask.findById(newTask._id)
      .populate("influencerId", "name email profileImage role")
      .populate("campaignId", "name category platforms budget status")
      .populate({
        path: "collaborationId",
        populate: [
          { path: "campaignId", select: "name category platforms budget status" },
          { path: "brandId", select: "name email profileImage" },
        ],
      });

    return res.status(201).json({
      success: true,
      message: isSubmitted ? "Deliverable submitted successfully" : "Task created successfully",
      data: populatedTask,
    });
  } catch (error) {
    console.error("Error in createInfluencerTask:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create task",
      error: error.message,
    });
  }
};

/**
 * @desc Get all influencer tasks (with optional filters)
 * @route GET /api/v1/influencer-tasks
 * @access Authenticated
 */
export const getAllInfluencerTasks = async (req, res) => {
  try {
    const { collaborationId, influencerId, campaignId, status } = req.query;
    const filter = {};

    if (collaborationId && mongoose.Types.ObjectId.isValid(collaborationId)) {
      filter.collaborationId = collaborationId;
    }

    if (influencerId && mongoose.Types.ObjectId.isValid(influencerId)) {
      filter.influencerId = influencerId;
    }

    if (campaignId && mongoose.Types.ObjectId.isValid(campaignId)) {
      filter.campaignId = campaignId;
    }

    if (status) {
      filter.status = status;
    }

    const tasks = await InfluencerTask.find(filter)
      .populate("influencerId", "name email profileImage role")
      .populate("campaignId", "name category platforms budget status")
      .populate({
        path: "collaborationId",
        populate: [
          { path: "campaignId", select: "name category platforms budget status" },
          { path: "brandId", select: "name email profileImage" },
        ],
      })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    console.error("Error in getAllInfluencerTasks:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch influencer tasks",
      error: error.message,
    });
  }
};

/**
 * @desc Get tasks for the logged in influencer
 * @route GET /api/v1/influencer-tasks/my-tasks
 * @access Authenticated (Influencer)
 */
export const getMyInfluencerTasks = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: User not authenticated",
      });
    }

    const { status } = req.query;
    const filter = { influencerId: userId };

    if (status) {
      filter.status = status;
    }

    const tasks = await InfluencerTask.find(filter)
      .populate("influencerId", "name email profileImage role")
      .populate("campaignId", "name category platforms budget status")
      .populate({
        path: "collaborationId",
        populate: [
          { path: "campaignId", select: "name category platforms budget status" },
          { path: "brandId", select: "name email profileImage" },
        ],
      })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    console.error("Error in getMyInfluencerTasks:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch your tasks",
      error: error.message,
    });
  }
};

/**
 * @desc Get tasks by collaboration ID
 * @route GET /api/v1/influencer-tasks/collaboration/:collaborationId
 * @access Authenticated
 */
export const getTasksByCollaborationId = async (req, res) => {
  try {
    const { collaborationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(collaborationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collaboration ID",
      });
    }

    const tasks = await InfluencerTask.find({ collaborationId })
      .populate("influencerId", "name email profileImage role")
      .populate("campaignId", "name category platforms budget status")
      .populate({
        path: "collaborationId",
        populate: [
          { path: "campaignId", select: "name category platforms budget status" },
          { path: "brandId", select: "name email profileImage" },
        ],
      })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    console.error("Error in getTasksByCollaborationId:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch tasks for collaboration",
      error: error.message,
    });
  }
};

/**
 * @desc Get single influencer task by ID
 * @route GET /api/v1/influencer-tasks/:id
 * @access Authenticated
 */
export const getInfluencerTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await InfluencerTask.findById(id)
      .populate("influencerId", "name email profileImage role")
      .populate("campaignId", "name category platforms budget status")
      .populate({
        path: "collaborationId",
        populate: [
          { path: "campaignId", select: "name category platforms budget status requirements" },
          { path: "brandId", select: "name email profileImage" },
        ],
      })
      .lean();

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Influencer task not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    console.error("Error in getInfluencerTaskById:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch influencer task",
      error: error.message,
    });
  }
};

/**
 * @desc Update task details / status / multi-platform submissions
 * @route PUT/PATCH /api/v1/influencer-tasks/:id
 * @access Authenticated
 */
export const updateInfluencerTask = async (req, res) => {
  try {
    const userRole = req.user?.role;
    if (userRole === "influencer") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Influencers cannot modify task specifications. Use submit deliverable endpoint instead.",
      });
    }

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const taskDoc = await InfluencerTask.findById(id);
    if (!taskDoc) {
      return res.status(404).json({
        success: false,
        message: "Influencer task not found",
      });
    }

    const { task, title, url, platform, submissions, status, feedback, submitDate } = req.body;

    if (!taskDoc.task) {
      taskDoc.task = {};
    }

    if (task?.title || title) {
      taskDoc.task.title = task?.title || title;
    }

    if (Array.isArray(task?.submissions)) {
      taskDoc.task.submissions = task.submissions;
    } else if (Array.isArray(submissions)) {
      taskDoc.task.submissions = submissions;
    }

    if (task?.url || url) {
      taskDoc.task.url = task?.url || url;
    }
    if (task?.platform || platform) {
      taskDoc.task.platform = task?.platform || platform;
    }

    if (status) {
      taskDoc.status = status;
    }
    if (feedback !== undefined) {
      taskDoc.feedback = feedback;
    }
    if (submitDate) {
      taskDoc.submitDate = new Date(submitDate);
    }

    await taskDoc.save();

    const updatedTask = await InfluencerTask.findById(id)
      .populate("influencerId", "name email profileImage role")
      .populate("campaignId", "name category platforms budget status")
      .populate({
        path: "collaborationId",
        populate: [
          { path: "campaignId", select: "name category platforms budget status" },
          { path: "brandId", select: "name email profileImage" },
        ],
      });

    return res.status(200).json({
      success: true,
      message: "Influencer task updated successfully",
      data: updatedTask,
    });
  } catch (error) {
    console.error("Error in updateInfluencerTask:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update influencer task",
      error: error.message,
    });
  }
};

/**
 * @desc Influencer submits task deliverable URL (supports multiple platforms & URLs)
 * @route PATCH /api/v1/influencer-tasks/:id/submit
 * @access Authenticated (Influencer)
 */
export const submitInfluencerTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { url, submissionUrl, title, platform, submissions } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    let resolvedSubmissions = [];
    if (Array.isArray(submissions) && submissions.length > 0) {
      resolvedSubmissions = submissions.filter((s) => s && s.url && s.url.trim());
    } else {
      const singleUrl = url || submissionUrl || "";
      if (singleUrl.trim()) {
        resolvedSubmissions = [{ platform: platform || "Instagram", url: singleUrl.trim() }];
      }
    }

    if (resolvedSubmissions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one deliverable platform and URL is required",
      });
    }

    const taskDoc = await InfluencerTask.findById(id);
    if (!taskDoc) {
      return res.status(404).json({
        success: false,
        message: "Influencer task not found",
      });
    }

    if (!taskDoc.task) {
      taskDoc.task = {};
    }

    taskDoc.task.submissions = resolvedSubmissions;
    taskDoc.task.url = resolvedSubmissions[0].url;
    taskDoc.task.platform = resolvedSubmissions[0].platform || platform || "";

    if (title) taskDoc.task.title = title;

    taskDoc.status = "submitted";
    taskDoc.submitDate = new Date();

    await taskDoc.save();

    // Sync collaboration status to 'submitted'
    try {
      const collab = await Collaboration.findById(taskDoc.collaborationId);
      if (collab && collab.status === "active") {
        collab.status = "submitted";
        await collab.save();
      }
    } catch (collabErr) {
      console.warn("Could not auto-update collaboration status:", collabErr);
    }

    const updatedTask = await InfluencerTask.findById(id)
      .populate("influencerId", "name email profileImage role")
      .populate("campaignId", "name category platforms budget status")
      .populate({
        path: "collaborationId",
        populate: [
          { path: "campaignId", select: "name category platforms budget status" },
          { path: "brandId", select: "name email profileImage" },
        ],
      });

    return res.status(200).json({
      success: true,
      message: "Task deliverables submitted successfully",
      data: updatedTask,
    });
  } catch (error) {
    console.error("Error in submitInfluencerTask:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to submit task",
      error: error.message,
    });
  }
};

/**
 * @desc Brand reviews task deliverable (approve / reject / request revision)
 * @route PATCH /api/v1/influencer-tasks/:id/review
 * @access Authenticated (Brand / Admin)
 */
export const reviewInfluencerTask = async (req, res) => {
  try {
    const userRole = req.user?.role;
    if (userRole === "influencer") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Influencers cannot review deliverables",
      });
    }

    const { id } = req.params;
    const { status, feedback } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const validReviewStatuses = [
      "approved",
      "rejected",
      "revision_requested",
      "completed",
    ];
    if (!status || !validReviewStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validReviewStatuses.join(", ")}`,
      });
    }

    const taskDoc = await InfluencerTask.findById(id);
    if (!taskDoc) {
      return res.status(404).json({
        success: false,
        message: "Influencer task not found",
      });
    }

    taskDoc.status = status;
    if (feedback !== undefined) {
      taskDoc.feedback = feedback;
    }

    await taskDoc.save();

    // If approved or completed, check if all tasks for collaboration are completed
    if (status === "approved" || status === "completed") {
      try {
        const remainingUnapproved = await InfluencerTask.countDocuments({
          collaborationId: taskDoc.collaborationId,
          status: { $nin: ["approved", "completed"] },
        });

        if (remainingUnapproved === 0) {
          const collab = await Collaboration.findById(taskDoc.collaborationId);
          if (collab && collab.status !== "completed") {
            collab.status = "approved";
            await collab.save();
          }
        }
      } catch (collabErr) {
        console.warn("Could not check collaboration tasks completion:", collabErr);
      }
    }

    const updatedTask = await InfluencerTask.findById(id)
      .populate("influencerId", "name email profileImage role")
      .populate("campaignId", "name category platforms budget status")
      .populate({
        path: "collaborationId",
        populate: [
          { path: "campaignId", select: "name category platforms budget status" },
          { path: "brandId", select: "name email profileImage" },
        ],
      });

    return res.status(200).json({
      success: true,
      message: `Task deliverable marked as ${status}`,
      data: updatedTask,
    });
  } catch (error) {
    console.error("Error in reviewInfluencerTask:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to review task",
      error: error.message,
    });
  }
};

/**
 * @desc Delete an influencer task
 * @route DELETE /api/v1/influencer-tasks/:id
 * @access Authenticated (Brand / Admin)
 */
export const deleteInfluencerTask = async (req, res) => {
  try {
    const userRole = req.user?.role;
    if (userRole === "influencer") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Influencers cannot delete tasks",
      });
    }

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await InfluencerTask.findById(id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Influencer task not found",
      });
    }

    await InfluencerTask.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Influencer task deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteInfluencerTask:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete task",
      error: error.message,
    });
  }
};
