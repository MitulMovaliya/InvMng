import { Router } from "express";
import {
  getUserProfile,
  updateUserProfile,
  changePassword,
  getShopSettings,
  updateShopSettings,
} from "../controllers/settingsController";
import { authMiddleware, authRole } from "../middleware/authMiddleware";
import { UserRole } from "../types";

const router = Router();

// Profile routes
router.get("/profile", authMiddleware, getUserProfile);
router.put("/profile", authMiddleware, updateUserProfile);
router.put("/change-password", authMiddleware, changePassword);

// Shop settings routes (Owner only)
router.get(
  "/shop",
  authMiddleware,
  authRole([UserRole.OWNER]),
  getShopSettings
);
router.put(
  "/shop",
  authMiddleware,
  authRole([UserRole.OWNER]),
  updateShopSettings
);

export default router;
