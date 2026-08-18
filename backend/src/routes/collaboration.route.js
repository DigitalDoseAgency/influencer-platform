import { Router } from "express";
import {
  createCollaboration,
  getAllCollaborations,
  getMyCollaborations,
  getCollaborationById,
  getCollaborationsByCampaignId,
  updateCollaboration,
  updateCollaborationStatus,
  releaseCollaborationPayment,
  getCollaborationStats,
  deleteCollaboration,
} from "../controllers/collaboration.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Base list and creation
router
  .route("/")
  .post(verifyJWT, createCollaboration)
  .get(verifyJWT, getAllCollaborations);

// User-specific collaborations and overview statistics (must precede /:id)
router.route("/my-collaborations").get(verifyJWT, getMyCollaborations);
router.route("/stats/overview").get(verifyJWT, getCollaborationStats);

// Collaborations filtered by campaign ID
router
  .route("/campaign/:campaignId")
  .get(verifyJWT, getCollaborationsByCampaignId);

// Status and payment updates
router.route("/:id/status").patch(verifyJWT, updateCollaborationStatus);
router.route("/:id/release-payment").post(verifyJWT, releaseCollaborationPayment);

// Single Collaboration CRUD
router
  .route("/:id")
  .get(verifyJWT, getCollaborationById)
  .put(verifyJWT, updateCollaboration)
  .patch(verifyJWT, updateCollaboration)
  .delete(verifyJWT, deleteCollaboration);

export default router;
