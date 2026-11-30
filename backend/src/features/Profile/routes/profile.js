import { Router } from "express";

import {
  getFreelancerProfile,
  saveFreelancerProfile,
} from "../controllers/freelancerProfile.js";
import { authMiddleware } from "../../../shared/middlewares/auth.js";
import {
  getOwnProfile,
  updateOwnContractorCnpj,
} from "../controllers/userProfile.js";

const router = Router();

router.get("/me", authMiddleware, getOwnProfile);
router.get("/freelancer", authMiddleware, getFreelancerProfile);
router.put("/freelancer", authMiddleware, saveFreelancerProfile);

export default router;
