import { Router } from "express";
import {
  connectYouTubeChannel,
  previewYouTubeChannel,
  getYouTubeStatus,
  syncYouTubeData,
  disconnectYouTubeChannel,
  getYouTubeChannelByUserId,
} from "../controllers/youtube.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Preview channel details before connecting (Influencer)
router.get("/preview", verifyJWT, previewYouTubeChannel);

// Connect / Link YouTube Channel (Influencer)
router.post("/connect", verifyJWT, connectYouTubeChannel);

// Current YouTube Connection Status (Influencer)
router.get("/status", verifyJWT, getYouTubeStatus);

// Sync Live Metrics from YouTube Data API (Influencer)
router.post("/sync", verifyJWT, syncYouTubeData);

// Disconnect YouTube Channel (Influencer)
router.post("/disconnect", verifyJWT, disconnectYouTubeChannel);

// Public / Authenticated Creator YouTube Channel Details
router.get("/channel/:userId", getYouTubeChannelByUserId);

export default router;
