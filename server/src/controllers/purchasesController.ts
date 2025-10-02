import { Request, Response } from "express";
import { sendError, sendSuccess } from "../middleware/globalController";
import { prisma } from "../lib/prisma";
/**
 * createNewPurchase
 */

export const createNewPurchase = async (req: Request, res: Response) => {
  try {
    const {
      supplierName,
      supplierPhone,
      items,
      discount,
    }: {
      supplierName?: string;
      supplierPhone?: string;
      discount?: number;
      items: {
        productId: string;
        quantity: number;
        costPrice: number;
      }[];
    } = req.body;

    // Validation
    if (!supplierName || supplierName.trim() === "") {
      return sendError(res, "Supplier name is required", 400);
    }

    if (!supplierPhone || supplierPhone.trim() === "") {
      return sendError(res, "Supplier phone is required", 400);
    }

    if (discount && (discount < 0 || discount > 100)) {
      return sendError(res, "Discount must be between 0 and 100", 400);
    }

    if (!items || items.length === 0) {
      return sendError(res, "Items are required", 400);
    }

    for (const item of items) {
      if (!item.productId || item.productId.trim() === "") {
        return sendError(res, "Product ID is required for all items", 400);
      }
      if (!item.quantity || item.quantity <= 0) {
        return sendError(res, "Quantity must be greater than 0", 400);
      }
      if (!item.costPrice || item.costPrice <= 0) {
        return sendError(res, "Cost price must be greater than 0", 400);
      }
    }

    if (!items || items.length === 0) {
      return sendError(res, "Items are required", 400);
    }

    const purchaseItems: {
      productId: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }[] = [];

    let subTotal = 0;

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId, shopId: req.user.shopId },
      });
      if (!product) {
        return sendError(
          res,
          `Product with ID ${item.productId} not found`,
          404
        );
      }
      const itemTotal = item.quantity * item.costPrice;
      subTotal += itemTotal;
      purchaseItems.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice: item.costPrice,
        totalPrice: itemTotal,
      });
    }

    const discountAmount = discount ? (subTotal * discount) / 100 : 0;
    const totalAmount = subTotal - discountAmount;

    const purchaseNumber = `PUR-${Date.now()}`;

    const purchase = await prisma.$transaction(async (p) => {
      const newPurchase = await p.purchase.create({
        data: {
          purchaseNumber,
          supplierName,
          supplierPhone,
          discount: discount || 0,
          shopId: req.user.shopId,
          userId: req.user.id,
          finalAmount: totalAmount,
          totalAmount: subTotal,
        },
      });

      const createPurchaseItems = await Promise.all(
        purchaseItems.map((item) =>
          p.purchaseItem.create({
            data: {
              purchaseId: newPurchase.id,
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalPrice: item.totalPrice,
            },
          })
        )
      );

      //return purchase with iteam and user
      const purchaseWithItems = await p.purchase.findUnique({
        where: { id: newPurchase.id },
        include: {
          purchaseItems: {
            include: {
              product: true,
            },
          },
          user: {
            select: { firstName: true, lastName: true },
          },
        },
      });

      for (const item of items) {
        await p.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }

      return purchaseWithItems;
    });

    return sendSuccess(res, purchase, "Purchase created successfully");
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
};

/**
 * Get all purchases
 */

export const allPurchases = async (req: Request, res: Response) => {
  try {
    const { page, limit, search, startDate, endDate } = req.query;
    let pageNumber = parseInt(page as string) || 1;
    let limitNumber = parseInt(limit as string) || 10;

    const where: any = {
      shopId: req.user.shopId,
    };
    if (search) {
      where.OR = [
        { supplierName: { contains: search, mode: "insensitive" } },
        { purchaseNumber: { contains: search, mode: "insensitive" } },
      ];
    }
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate as string);
      if (endDate) where.createdAt.lte = new Date(endDate as string);
    }

    const [purchases, total] = await Promise.all([
      prisma.purchase.findMany({
        where,
        include: {
          purchaseItems: {
            include: {
              product: true,
            },
          },
          user: {
            select: { firstName: true, lastName: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (pageNumber - 1) * limitNumber,
        take: limitNumber,
      }),
      prisma.purchase.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limitNumber);

    return sendSuccess(
      res,
      {
        purchases,
        pagination: {
          total,
          totalPages,
          currentPage: pageNumber,
          perPage: limitNumber,
        },
      },
      "Purchases fetched successfully",
      200
    );
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
};
