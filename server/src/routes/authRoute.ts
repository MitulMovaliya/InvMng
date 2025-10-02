import { Router } from "express";
import { login, profile, register } from "../controllers/authController";
import { authMiddleware, authRole } from "../middleware/authMiddleware";

const router = Router();

// router.post("/login", login);
router.post("/register", register);
router.post("/login", login);
router.get("/profile", authMiddleware, profile);

export default router;
