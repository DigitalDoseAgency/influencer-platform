import { Router } from "express";
import {
  getBrandProfile,
  updateBrandProfile,
  uploadBrandImage,
  getBrandById,
} from "../controllers/brand.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Protect all brand routes with JWT authentication
router.use(verifyJWT);

router
  .route("/profile")
  .get(getBrandProfile)
  .put(upload.single("image"), updateBrandProfile);

router
  .route("/upload-image")
  .post(upload.single("image"), uploadBrandImage);

// Get single brand details by ID
router.route("/:id").get(getBrandById);

export default router;
