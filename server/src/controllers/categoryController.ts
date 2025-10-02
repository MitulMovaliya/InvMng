import { Request, Response } from "express";
import { sendError, sendSuccess } from "../middleware/globalController";
import { prisma } from "../lib/prisma";
import { z } from "zod";

/**
 * Create Category
 */
export async function createCategory(req: Request, res: Response) {
  try {
    const categorySchema = z.object({
      name: z.string().min(1, "Name is required"),
      description: z.string().min(1, "Description is required"),
    });

    const validation = categorySchema.safeParse(req.body);

    if (!validation.success) {
      return sendError(
        res,
        "Validation error",
        400,
        validation.error.issues[0].message
      );
    }

    const { name, description } = validation.data;
    //check for existing category
    const existingCategory = await prisma.category.findFirst({
      where: {
        name: {
          equals: name,
          mode: "insensitive",
        },
        shopId: req.user?.shopId,
      },
    });

    if (existingCategory) {
      return sendError(res, "Category with this name already exists", 400);
    }

    const category = await prisma.category.create({
      data: {
        name,
        description,
        shopId: req.user.shopId,
      },
    });

    return sendSuccess(res, category, "Category created successfully", 201);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * update Category
 */

export async function updateCategory(req: Request, res: Response) {
  try {
    const { name, description }: { name: string; description: string } =
      req.body;
    const { id } = req.params;

    const category = await prisma.category.findFirst({
      where: {
        id,
        shopId: req.user.shopId,
      },
    });

    if (!category) {
      return sendError(res, "Category not found", 404);
    }

    const existingCategory = await prisma.category.findFirst({
      where: {
        name: {
          equals: name,
          mode: "insensitive",
        },
        shopId: req.user?.shopId,
      },
    });
    if (existingCategory && existingCategory.id !== id) {
      return sendError(res, "Category with this name already exists", 400);
    }

    let updateData: {
      name: string;
      description: string | null;
    } = {
      name: category.name,
      description: category.description,
    };

    if (name) updateData.name = name;
    if (description) updateData.description = description;

    const updatedData = await prisma.category.update({
      where: {
        id,
        shopId: req.user.shopId,
      },
      data: updateData,
    });

    return sendSuccess(res, updatedData, "Category updated successfully");
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * getCategories
 */

export async function getCategories(req: Request, res: Response) {
  try {
    const categories = await prisma.category.findMany({
      where: {
        shopId: req.user.shopId,
      },
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return sendSuccess(res, categories, "Categories fetched successfully");
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * deleteCategory
 */

export async function deleteCategory(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const category = await prisma.category.findUnique({
      where: {
        id,
      },
    });
    if (!category) return sendError(res, "Category not found", 404);

    await prisma.category.delete({
      where: {
        id,
      },
    });
    return sendSuccess(res, null, "Category deleted successfully");
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}
