import { Router } from "express";
import authRoute from "./authRoute";
import userRoute from "./userRoute";
import categoryRoute from "./categoryRoute";
import productRoute from "./productRoute";
import salesRoute from "./salesRoute";
import purchasesRoute from "./purchasesRoute";
import analyticsRoute from "./analyticsRoute";
import settingsRoute from "./settingsRoute";

const router = Router();

router.use("/auth", authRoute);
router.use("/users", userRoute);
router.use("/categories", categoryRoute);
router.use("/products", productRoute);
router.use("/sales", salesRoute);
router.use("/purchases", purchasesRoute);
router.use("/analytics", analyticsRoute);
router.use("/settings", settingsRoute);

export default router;
