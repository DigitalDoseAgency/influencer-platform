import { Router } from "express";
import {
  loginUser,
  logoutUser,
  registerUser,
  changePassword,
  getAllBrands,
} from "../controllers/user.controller.js";
import { verifyJWT, verifyAdminJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/register").post(registerUser);
router.route("/login").post(loginUser);
router.route("/logout").post(logoutUser);
router.route("/change-password").put(verifyJWT, changePassword);
router.route("/brands").get(getAllBrands);

export default router;
