import { Router } from "express";
import {
  getProfileStatus,
  getInfluencerProfile,
  updateInfluencerProfile,
  uploadProfileImage,
  getVerifiedInfluencers,
  getInfluencerById,
} from "../controllers/influencer.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Discover / All verified influencers (Public or Authenticated)
router.route("/all").get(getVerifiedInfluencers);
router.route("/verified").get(getVerifiedInfluencers);
router.route("/discover").get(getVerifiedInfluencers);

// Profile completion status check
router.route("/profile/status").get(verifyJWT, getProfileStatus);
router.route("/status").get(verifyJWT, getProfileStatus);

// Profile fetch & update endpoints
router
  .route("/profile")
  .get(verifyJWT, getInfluencerProfile)
  .put(verifyJWT, upload.single("profileImage"), updateInfluencerProfile)
  .patch(verifyJWT, upload.single("profileImage"), updateInfluencerProfile)
  .post(verifyJWT, upload.single("profileImage"), updateInfluencerProfile);

router.route("/me").get(verifyJWT, getInfluencerProfile);

// Get single influencer profile by ID (User ID or Profile ID)
router.route("/:id").get(getInfluencerById);

// Direct image upload endpoint
router
  .route("/upload-image")
  .post(verifyJWT, upload.single("image"), uploadProfileImage);

export default router;
