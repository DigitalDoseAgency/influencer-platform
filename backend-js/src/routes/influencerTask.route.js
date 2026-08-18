import { Router } from "express";
import {
  createInfluencerTask,
  getAllInfluencerTasks,
  getMyInfluencerTasks,
  getTasksByCollaborationId,
  getInfluencerTaskById,
  updateInfluencerTask,
  submitInfluencerTask,
  reviewInfluencerTask,
  deleteInfluencerTask,
} from "../controllers/influencerTask.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Base routes (Create task / List tasks with filters)
router
  .route("/")
  .post(verifyJWT, createInfluencerTask)
  .get(verifyJWT, getAllInfluencerTasks);

// Logged-in user's assigned tasks
router.route("/my-tasks").get(verifyJWT, getMyInfluencerTasks);

// Tasks filtered by Collaboration ID
router
  .route("/collaboration/:collaborationId")
  .get(verifyJWT, getTasksByCollaborationId);

// Actions: Submitting deliverables & Reviewing (Approve/Reject/Revision)
router.route("/:id/submit").patch(verifyJWT, submitInfluencerTask);
router.route("/:id/review").patch(verifyJWT, reviewInfluencerTask);

// Single Task CRUD
router
  .route("/:id")
  .get(verifyJWT, getInfluencerTaskById)
  .put(verifyJWT, updateInfluencerTask)
  .patch(verifyJWT, updateInfluencerTask)
  .delete(verifyJWT, deleteInfluencerTask);

export default router;
