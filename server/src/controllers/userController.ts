import { Request, Response } from "express";
import { sendError, sendSuccess } from "../middleware/globalController";
import { prisma } from "../lib/prisma";
import bcrypt from "bcrypt";
import { UserRole } from "../types";
import { z } from "zod";

/**
 * getAllUsers
 */
export async function getAllUsers(req: Request, res: Response) {
  try {
    const users = await prisma.user.findMany({
      where: {
        shopId: req.user?.shopId,
        id: { not: req.user?.id },
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    sendSuccess(res, users, "Users fetched successfully", 200);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * getUserById
 */

export async function getUserById(req: Request, res: Response) {
  try {
    const user = await prisma.user.findUnique({
      where: {
        shopId: req.user?.shopId,
        id: req.params.id,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
      },
    });

    sendSuccess(res, user, "User fetched successfully", 200);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * createStaff
 */

export async function createStaff(req: Request, res: Response) {
  const { firstName, lastName, email, password, role } = req.body;
  try {
    const schema = z.object({
      firstName: z.string().min(1, "First name is required"),
      lastName: z.string().min(1, "Last name is required"),
      email: z.string().min(1, "Email is required").email("Invalid email"),
      password: z
        .string()
        .min(6, "Password must be at least 6 characters")
        .regex(
          /^(?=.*[A-Z])(?=.*[!@#$%^&*])/,
          "Password must contain at least one uppercase letter and one special character"
        ),
      role: z.enum([UserRole.CASHIER, UserRole.STOCK_MANAGER], {
        message: "Role is required",
      }),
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

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      return sendError(res, "User already exists", 400);
    }
    if (UserRole.CASHIER != role && UserRole.STOCK_MANAGER != role) {
      return sendError(res, "Invalid role", 400);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        password: hashedPassword,
        role,
        shopId: req.user?.shopId,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
    sendSuccess(res, newUser, "User created successfully", 201);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * updateUser
 */

export async function updateUser(req: Request, res: Response) {
  const { firstName, lastName, role, password } = req.body;
  try {
    const schema = z.object({
      firstName: z.string().min(1, "First name is required").optional(),
      lastName: z.string().min(1, "Last name is required").optional(),
      password: z
        .string()
        .min(6, "Password must be at least 6 characters")
        .regex(
          /^(?=.*[A-Z])(?=.*[!@#$%^&*])/,
          "Password must contain at least one uppercase letter and one special character"
        )
        .optional(),
      role: z
        .enum([UserRole.CASHIER, UserRole.STOCK_MANAGER], {
          message: "Role is required",
        })
        .optional(),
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
      where: {
        shopId: req.user?.shopId,
        id: req.params.id,
      },
    });

    let updateData: any = {
      firstName: firstName,
      lastName: lastName,
      role: role,
    };

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateData.password = hashedPassword;
    }

    if (!user) {
      return sendError(res, "User not found", 404);
    }
    if (user.role === UserRole.OWNER) {
      return sendError(res, "Cannot update owner", 403);
    }
    const updatedUser = await prisma.user.update({
      where: {
        id: req.params.id,
      },
      data: updateData,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
    sendSuccess(res, updatedUser, "User updated successfully", 200);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * deleteUser
 */

export async function deleteUser(req: Request, res: Response) {
  try {
    const user = await prisma.user.findUnique({
      where: {
        shopId: req.user?.shopId,
        id: req.params.id,
      },
    });
    if (!user) {
      return sendError(res, "User not found", 404);
    }
    if (user.role === UserRole.OWNER) {
      return sendError(res, "Cannot delete owner", 403);
    }
    await prisma.user.delete({
      where: {
        id: req.params.id,
        shopId: req.user?.shopId,
      },
    });
    sendSuccess(res, null, "User deleted successfully", 204);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}
