import { Router } from "express";
import {
  getBrandProfile,
  updateBrandProfile,
  uploadBrandImage,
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

export default router;
