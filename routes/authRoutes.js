import express from "express";
import { signIn, signUp, signOut, me } from "../controllers/authController.js";
import { verifyToken, requireRole, ROLES } from "../middleware/auth.js";
import { signinLimiter, signupLimiter } from "../middleware/rateLimit.js";

const router = express.Router();

router.post("/signup", signinLimiter, signUp);
router.get("/me", verifyToken, me);
router.post(
  "/signin",
  verifyToken,
  requireRole(ROLES.ADMIN),
  signupLimiter,
  signIn,
);

export default router;
