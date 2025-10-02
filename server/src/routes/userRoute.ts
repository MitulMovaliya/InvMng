import { Router } from "express";
import { createStaff, deleteUser, getAllUsers, getUserById, updateUser } from "../controllers/userController";
import { authMiddleware, authRole } from "../middleware/authMiddleware";
import { UserRole } from "../types";


const router = Router();

router.get("/", authMiddleware, authRole([UserRole.OWNER]), getAllUsers);
router.get("/:id", authMiddleware, authRole([UserRole.OWNER]), getUserById);
router.post("/", authMiddleware, authRole([UserRole.OWNER]), createStaff);
router.put("/:id", authMiddleware, authRole([UserRole.OWNER]), updateUser);
router.delete("/:id", authMiddleware, authRole([UserRole.OWNER]), deleteUser);


export default router;