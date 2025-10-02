import { Request, Response } from "express";
import { sendError, sendSuccess } from "../middleware/globalController";
import { prisma } from "../lib/prisma";
import { includes } from "zod";

/**
 * List of all sales
 */
export async function allSales(req: Request, res: Response) {
  try {
    const { page, limit, search, startDate, endDate } = req.query;
    let pageNumber = parseInt(page as string) || 1;
    let limitNumber = parseInt(limit as string) || 10;

    const where: any = {
      shopId: req.user.shopId,
    };
    if (search) {
      where.OR = [
        { customerName: { contains: search, mode: "insensitive" } },
        { saleNumber: { contains: search, mode: "insensitive" } },
      ];
    }
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate as string);
      if (endDate) where.createdAt.lte = new Date(endDate as string);
    }

    const [sales, total] = await Promise.all([
      prisma.sale.findMany({
        where,
        include: {
          saleItems: {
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
      prisma.sale.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limitNumber);

    return sendSuccess(
      res,
      {
        sales,
        pagination: {
          total,
          totalPages,
          currentPage: pageNumber,
          perPage: limitNumber,
        },
      },
      "Sales fetched successfully",
      200
    );
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * create a new sale
 */
export async function createSale(req: Request, res: Response) {
  try {
    const {
      customerName,
      customerPhone,
      items,
      discount,
      paymentMethod,
    }: {
      customerName?: string;
      customerPhone?: string;
      items: { productId: string; quantity: number }[];
      discount?: number;
      paymentMethod?: string;
    } = req.body;

    if (!items || items.length === 0) {
      return sendError(res, "Sale items are required", 400);
    }
    if (discount && (discount < 0 || discount > 100)) {
      return sendError(res, "Discount must be between 0 and 100", 400);
    }

    const saleItems: {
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
        return sendError(res, `Product not found: ${item.productId}`, 404);
      }
      if (product.stock < item.quantity) {
        return sendError(
          res,
          `Insufficient stock for product: ${product.name}`,
          400
        );
      }
      const itemTotal = product.price * item.quantity;
      subTotal += itemTotal;

      saleItems.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice: product.price,
        totalPrice: itemTotal,
      });
    }

    const discountAmount = discount ? (subTotal * discount) / 100 : 0;
    const finalAmount = subTotal - discountAmount;

    const sale = await prisma.$transaction(async (p) => {
      const newSale = await p.sale.create({
        data: {
          saleNumber: `SALE-${Date.now()}`,
          shopId: req.user.shopId,
          userId: req.user.id,
          customerName,
          customerPhone,
          totalAmount: subTotal,
          discount: discount,
          finalAmount,
          paymentMethod: paymentMethod,
        },
      });

      const createdSaleItems = await Promise.all(
        saleItems.map((item) =>
          p.saleItem.create({
            data: {
              saleId: newSale.id,
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalPrice: item.totalPrice,
            },
          })
        )
      );

      const updatedProducts = await Promise.all(
        saleItems.map((item) =>
          p.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          })
        )
      );

      //updated sale data
      const completeSale = await p.sale.findUnique({
        where: { id: newSale.id },
        include: {
          saleItems: { include: { product: true } },
          user: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
        },
      });

      return completeSale;
    });

    return sendSuccess(res, sale, "Sale created successfully", 201);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}
