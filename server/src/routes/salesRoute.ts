import { Router } from "express";
import { allSales, createSale } from "../controllers/salesController";
import { authMiddleware, authRole } from "../middleware/authMiddleware";
import { UserRole } from "../types";

const router = Router();

router.get(
  "/",
  authMiddleware,
  authRole([UserRole.CASHIER, UserRole.OWNER, UserRole.STOCK_MANAGER]),
  allSales
);
router.post(
  "/",
  authMiddleware,
  authRole([UserRole.CASHIER, UserRole.OWNER, UserRole.STOCK_MANAGER]),
  createSale
);

export default router;
