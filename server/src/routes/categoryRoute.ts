import { Router } from "express";
import { authMiddleware, authRole } from "../middleware/authMiddleware";
import { UserRole } from "../types";
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "../controllers/categoryController";

const router = Router();

router.post("/", authMiddleware, authRole([UserRole.OWNER]), createCategory);
router.put("/:id", authMiddleware, authRole([UserRole.OWNER]), updateCategory);
router.get(
  "/",
  authMiddleware,
  authRole([UserRole.OWNER, UserRole.CASHIER, UserRole.STOCK_MANAGER]),
  getCategories
);
router.delete(
  "/:id",
  authMiddleware,
  authRole([UserRole.OWNER]),
  deleteCategory
);

export default router;
