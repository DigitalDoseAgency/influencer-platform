import { Router } from "express";
import {
  getAuthURL,
  handleOAuthCallback,
  getInstagramStatus,
  disconnectInstagram,
  syncInstagramData,
} from "../controllers/instagram.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// OAuth Authorization URL generator (Influencer only)
router.get("/auth-url", verifyJWT, getAuthURL);

// OAuth Callback Handler from Meta/Instagram
router.get("/callback", handleOAuthCallback);

// Current Instagram Connection Status (Influencer only)
router.get("/status", verifyJWT, getInstagramStatus);

// Disconnect Instagram Account (Influencer only)
router.post("/disconnect", verifyJWT, disconnectInstagram);

// Sync Live Metrics from Instagram Graph API (Influencer only)
router.post("/sync", verifyJWT, syncInstagramData);

export default router;
