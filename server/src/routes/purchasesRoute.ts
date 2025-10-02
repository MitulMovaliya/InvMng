import { Router } from "express";
import { authMiddleware, authRole } from "../middleware/authMiddleware";
import { UserRole } from "../types";
import {
  allPurchases,
  createNewPurchase,
} from "../controllers/purchasesController";

const router = Router();

router.post(
  "/",
  authMiddleware,
  authRole([UserRole.STOCK_MANAGER, UserRole.OWNER]),
  createNewPurchase
);
router.get(
  "/",
  authMiddleware,
  authRole([UserRole.STOCK_MANAGER, UserRole.OWNER]),
  allPurchases
);

export default router;
