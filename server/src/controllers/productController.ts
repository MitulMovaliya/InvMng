import { Request, Response } from "express";
import { sendError, sendSuccess } from "../middleware/globalController";
import { prisma } from "../lib/prisma";

/**
 * createProduct
 */
export async function createProduct(req: Request, res: Response) {
  try {
    const {
      name,
      description,
      sku,
      price,
      costPrice,
      stock,
      minStock,
      categoryId,
    } = req.body;

    // Validate required fields
    if (!name || !price || !categoryId || !sku) {
      return sendError(
        res,
        "Missing required fields: name, price, categoryId, sku",
        400
      );
    }

    //category existence check
    const category = await prisma.category.findUnique({
      where: { id: categoryId, shopId: req.user.shopId },
    });

    if (!category) {
      return sendError(res, "Category not found", 404);
    }

    //check sku uniqueness
    const existingProduct = await prisma.product.findFirst({
      where: {
        sku,
        shopId: req.user.shopId,
      },
    });
    if (existingProduct) {
      return sendError(res, "SKU must be unique", 400);
    }

    // Create product in database (assuming you have a Prisma client)
    const newProduct = await prisma.product.create({
      data: {
        name,
        description,
        sku,
        price,
        costPrice,
        stock,
        minStock,
        categoryId,
        shopId: req.user.shopId,
      },
      include: {
        category: true,
      },
    });

    return sendSuccess(res, newProduct, "Product created successfully", 201);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * getAllProducts
 */
export async function getAllProducts(req: Request, res: Response) {
  try {
    const products = await prisma.product.findMany({
      where: {
        shopId: req.user.shopId,
      },
      include: {
        category: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return sendSuccess(res, products, "Products retrieved successfully");
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * getProductById
 */
export async function getProductById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const product = await prisma.product.findFirst({
      where: {
        id,
        shopId: req.user.shopId,
      },
      include: {
        category: true,
      },
    });
    if (!product) {
      return sendError(res, "Product not found", 404);
    }
    return sendSuccess(res, product, "Product retrieved successfully");
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * updateProduct
 */
export async function updateProduct(req: Request, res: Response) {
  try {
    const {
      name,
      description,
      sku,
      price,
      costPrice,
      stock,
      minStock,
      categoryId,
    } = req.body;

    const { id } = req.params;

    //check sku uniqueness
    if (sku) {
      const existingProduct = await prisma.product.findFirst({
        where: {
          sku,
          shopId: req.user.shopId,
          id: { not: id },
        },
      });
      if (existingProduct) {
        return sendError(res, "SKU must be unique", 400);
      }
    }
    //category existence check
    if (categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: categoryId, shopId: req.user.shopId },
      });
      if (!category) {
        return sendError(res, "Category not found", 404);
      }
    }

    // Update product in database
    const updatedProduct = await prisma.product.update({
      where: { id, shopId: req.user.shopId },
      data: {
        name,
        description,
        sku,
        price,
        costPrice,
        stock,
        minStock,
        categoryId,
      },
      include: {
        category: true,
      },
    });
    return sendSuccess(res, updatedProduct, "Product updated successfully");
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * deleteProduct
 */
export async function deleteProduct(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const [salesCount, purchasesCount] = await Promise.all([
      prisma.saleItem.count({
        where: { productId: id },
      }),
      prisma.purchaseItem.count({
        where: { productId: id },
      }),
    ]);
    if (salesCount > 0 || purchasesCount > 0) {
      return sendError(
        res,
        "Cannot delete product associated with sales or purchases"
      );
    }

    const product = await prisma.product.findFirst({
      where: { id, shopId: req.user.shopId },
    });

    if (!product) {
      return sendError(res, "Product not found", 404);
    }
    await prisma.product.delete({
      where: { id, shopId: req.user.shopId },
    });
    return sendSuccess(res, null, "Product deleted successfully");
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}
