import { Router } from "express";
import {
  getAllCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  getMyCampaigns,
  applyToCampaign,
  getMyApplications,
  getBrandApplications,
  getCampaignApplications,
  updateApplicationStatus,
  getActiveCampaign
} from "../controllers/campaign.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Public / Explore Marketplace Routes
router.route("/").get(getAllCampaigns);
router.route("/active").get(getActiveCampaign);

// Authenticated specific routes (declared before /:id parameterized routes)
router.route("/create").post(verifyJWT, createCampaign);
router.route("/my-campaigns").get(verifyJWT, getMyCampaigns);
router.route("/my-applications").get(verifyJWT, getMyApplications);
router.route("/brand/applications").get(verifyJWT, getBrandApplications);
router.route("/brand-applications").get(verifyJWT, getBrandApplications);
router.route("/applications").get(verifyJWT, getBrandApplications);

// Application status update
router.route("/application/:applicationId/status").patch(verifyJWT, updateApplicationStatus);

// Campaign actions & applications
router.route("/:id/apply").post(verifyJWT, applyToCampaign);
router.route("/:id/applications").get(verifyJWT, getCampaignApplications);

// Single Campaign CRUD
router
  .route("/:id")
  .get(getCampaignById)
  .put(verifyJWT, updateCampaign)
  .patch(verifyJWT, updateCampaign)
  .delete(verifyJWT, deleteCampaign);

export default router;
