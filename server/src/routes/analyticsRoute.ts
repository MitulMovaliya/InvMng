import { Router } from "express";
import {
  getDashboardAnalytics,
  getSalesTrend,
  getTopProducts,
  getLowStockProducts,
  getRecentActivity,
} from "../controllers/analyticsController";
import { authMiddleware, authRole } from "../middleware/authMiddleware";
import { UserRole } from "../types";

const router = Router();

router.get(
  "/dashboard",
  authMiddleware,
  authRole([UserRole.OWNER, UserRole.STOCK_MANAGER]),
  getDashboardAnalytics
);
router.get(
  "/sales-trend",
  authMiddleware,
  authRole([UserRole.OWNER, UserRole.STOCK_MANAGER]),
  getSalesTrend
);
router.get(
  "/top-products",
  authMiddleware,
  authRole([UserRole.OWNER, UserRole.STOCK_MANAGER]),
  getTopProducts
);
router.get(
  "/low-stock",
  authMiddleware,
  authRole([UserRole.OWNER, UserRole.STOCK_MANAGER]),
  getLowStockProducts
);
router.get(
  "/recent-activity",
  authMiddleware,
  authRole([UserRole.OWNER, UserRole.STOCK_MANAGER, UserRole.CASHIER]),
  getRecentActivity
);

export default router;
