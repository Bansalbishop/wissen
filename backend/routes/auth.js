import express from "express";
const router = express.Router();
import {
  checkAuth,
  login,
  logout,
  signup,
} from "../controllers/authController.js";
import { protectRoute } from "../middleware/auth.js";

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/check", protectRoute, checkAuth);

export default router;
