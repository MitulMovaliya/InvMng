import { Router } from "express";
import { authMiddleware, authRole } from "../middleware/authMiddleware";
import { UserRole } from "../types";
import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  updateProduct,
} from "../controllers/productController";

const router = Router();

router.post("/", authMiddleware, authRole([UserRole.OWNER]), createProduct);
router.get(
  "/",
  authMiddleware,
  authRole([UserRole.OWNER, UserRole.CASHIER, UserRole.STOCK_MANAGER]),
  getAllProducts
);
router.get(
  "/:id",
  authMiddleware,
  authRole([UserRole.OWNER, UserRole.CASHIER, UserRole.STOCK_MANAGER]),
  getProductById
);
router.put("/:id", authMiddleware, authRole([UserRole.OWNER]), updateProduct);
router.delete(
  "/:id",
  authMiddleware,
  authRole([UserRole.OWNER]),
  deleteProduct
);

export default router;
