import { Request, Response } from "express";
import { sendError, sendSuccess } from "../middleware/globalController";
import { prisma } from "../lib/prisma";
import bcrypt from "bcrypt";
import { z } from "zod";

/**
 * Get User Profile
 */
export async function getUserProfile(req: Request, res: Response) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user?.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return sendError(res, "User not found", 404);
    }

    sendSuccess(res, user, "Profile fetched successfully", 200);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * Update User Profile
 */
export async function updateUserProfile(req: Request, res: Response) {
  const { firstName, lastName, email } = req.body;
  try {
    const schema = z.object({
      firstName: z.string().min(1, "First name is required").optional(),
      lastName: z.string().min(1, "Last name is required").optional(),
      email: z.string().email("Invalid email").optional(),
    });

    const validation = schema.safeParse(req.body);
    if (!validation.success) {
      return sendError(
        res,
        "Validation error",
        400,
        validation.error.issues[0].message
      );
    }

    // Check if email is already taken by another user
    if (email) {
      const existingUser = await prisma.user.findFirst({
        where: {
          email,
          id: { not: req.user?.id },
        },
      });
      if (existingUser) {
        return sendError(res, "Email already in use", 400);
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user?.id },
      data: {
        firstName,
        lastName,
        email,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
      },
    });

    sendSuccess(res, updatedUser, "Profile updated successfully", 200);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * Change Password
 */
export async function changePassword(req: Request, res: Response) {
  const { currentPassword, newPassword } = req.body;
  try {
    const schema = z.object({
      currentPassword: z.string().min(1, "Current password is required"),
      newPassword: z
        .string()
        .min(6, "Password must be at least 6 characters")
        .regex(
          /^(?=.*[A-Z])(?=.*[!@#$%^&*])/,
          "Password must contain at least one uppercase letter and one special character"
        ),
    });

    const validation = schema.safeParse(req.body);
    if (!validation.success) {
      return sendError(
        res,
        "Validation error",
        400,
        validation.error.issues[0].message
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user?.id },
    });

    if (!user) {
      return sendError(res, "User not found", 404);
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );
    if (!isPasswordValid) {
      return sendError(res, "Current password is incorrect", 400);
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: req.user?.id },
      data: { password: hashedPassword },
    });

    sendSuccess(res, null, "Password changed successfully", 200);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * Get Shop Settings
 */
export async function getShopSettings(req: Request, res: Response) {
  try {
    const shop = await prisma.shop.findUnique({
      where: { id: req.user?.shopId },
      select: {
        id: true,
        name: true,
        address: true,
        phone: true,
        email: true,
      },
    });

    if (!shop) {
      return sendError(res, "Shop not found", 404);
    }

    sendSuccess(res, shop, "Shop settings fetched successfully", 200);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * Update Shop Settings
 */
export async function updateShopSettings(req: Request, res: Response) {
  const { name, address, phone, email } = req.body;
  try {
    const schema = z.object({
      name: z.string().min(1, "Shop name is required").optional(),
      address: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().email("Invalid email").optional(),
    });

    const validation = schema.safeParse(req.body);
    if (!validation.success) {
      return sendError(
        res,
        "Validation error",
        400,
        validation.error.issues[0].message
      );
    }

    const updatedShop = await prisma.shop.update({
      where: { id: req.user?.shopId },
      data: {
        name,
        address,
        phone,
        email,
      },
      select: {
        id: true,
        name: true,
        address: true,
        phone: true,
        email: true,
      },
    });

    sendSuccess(res, updatedShop, "Shop settings updated successfully", 200);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}
