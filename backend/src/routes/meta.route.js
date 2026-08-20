import { Router } from "express";
import {
  generateAuthURL,
  metacallback,
} from "../controllers/meta.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
const router = Router();

router.get("/", verifyJWT, generateAuthURL);
router.get("/callback", metacallback);

export default router;
