import { Request, Response } from "express";
import { sendError, sendSuccess } from "../middleware/globalController";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key";

/**
 * Register
 */
export async function register(req: Request, res: Response) {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      shopName,
      shopAddress,
      shopPhone,
      shopEmail,
    } = req.body;

    if (!email || !password) {
      throw new Error("Email and password are required");
    }

    const registerSchema = z.object({
      email: z.string().email("Invalid email format"),
      password: z
        .string()
        .min(6, "Password must be at least 6 characters")
        .regex(
          /^(?=.*[A-Z])(?=.*[!@#$%^&*])/,
          "Password must contain at least one uppercase letter and one special character"
        ),
      firstName: z.string().min(2).max(100),
      lastName: z.string().min(2).max(100),
      shopName: z.string().min(2).max(100),
      shopAddress: z.string().min(2).max(200),
      shopPhone: z.string().min(10).max(15),
      shopEmail: z.string().email("Invalid email format"),
    });

    const validationResult = registerSchema.safeParse({
      email,
      password,
      firstName,
      lastName,
      shopName,
      shopAddress,
      shopPhone,
      shopEmail,
    });

    if (!validationResult.success) {
      return sendError(
        res,
        "Validation Error",
        400,
        validationResult.error.issues[0].message
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
      select: {
        id: true,
        email: true,
      },
    });

    if (existingUser) return sendError(res, "User already exists", 409);

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await prisma.$transaction(async (p) => {
      const shop = await p.shop.create({
        data: {
          name: shopName,
          address: shopAddress,
          phone: shopPhone,
          email: shopEmail,
          ownerId: "",
        },
      });

      const user = await p.user.create({
        data: {
          email,
          password: hashedPassword,
          firstName,
          lastName,
          role: "OWNER",
          shopId: shop.id,
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
        },
      });

      const updatedShop = await p.shop.update({
        where: { id: shop.id },
        data: { ownerId: user.id },
      });

      return { user, shop: updatedShop };
    });
    const token = jwt.sign(
      {
        id: result.user.id,
        email: result.user.email,
        shopId: result.shop.id,
        role: result.user.role,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return sendSuccess(
      res,
      {
        token,
        user: {
          id: result.user.id,
          email: result.user.email,
          firstName: result.user.firstName,
          lastName: result.user.lastName,
          role: result.user.role,
          shop: {
            id: result.shop.id,
            name: result.shop.name,
          },
        },
      },
      "User registered successfully",
      201
    );
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * Login
 */
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new Error("Email and password are required");
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return sendError(res, "Invalid email or password", 401);
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return sendError(res, "Invalid email or password", 401);
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        shopId: user.shopId,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return sendSuccess(
      res,
      {
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          shop: {
            id: user.shopId,
          },
        },
      },
      "User logged in successfully",
      200
    );
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * Profile
 */
export async function profile(req: Request, res: Response) {
  try {
    const user = req.user;
    if (!user) {
      return sendError(res, "Unauthorized", 401);
    }

    const userData = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        role: true,
        shopId: true,
        shop: true,
      },
    });

    return sendSuccess(res, userData, "User profile retrieved successfully");
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}
