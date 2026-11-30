import { Router } from "express";
import { login } from "../controllers/login.js";
import { me } from "../controllers/me.js";
import { register } from "../controllers/register.js";
import { authMiddleware } from "../../../shared/middlewares/auth.js";
import {
  requestPasswordReset,
  resetPassword,
} from "../../ForgotPassword/controllers/ForgotPassword.js";

const router = Router();

router.post("/login", login);
router.post("/register", register);
router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password", resetPassword);
router.get("/me", authMiddleware, me);

export default router;
