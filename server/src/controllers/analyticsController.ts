import { Request, Response } from "express";
import { sendError, sendSuccess } from "../middleware/globalController";
import { prisma } from "../lib/prisma";

/**
 * Get Dashboard Analytics
 */
export async function getDashboardAnalytics(req: Request, res: Response) {
  try {
    const { period = "30" } = req.query; // days
    const days = parseInt(period as string);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const shopId = req.user?.shopId;

    // Get total revenue
    const salesData = await prisma.sale.aggregate({
      where: {
        shopId,
        status: "COMPLETED",
        createdAt: { gte: startDate },
      },
      _sum: { finalAmount: true },
      _count: true,
    });

    // Get previous period for comparison
    const prevStartDate = new Date(startDate);
    prevStartDate.setDate(prevStartDate.getDate() - days);
    const prevSalesData = await prisma.sale.aggregate({
      where: {
        shopId,
        status: "COMPLETED",
        createdAt: { gte: prevStartDate, lt: startDate },
      },
      _sum: { finalAmount: true },
      _count: true,
    });

    // Calculate percentage changes
    const totalRevenue = salesData._sum.finalAmount || 0;
    const prevRevenue = prevSalesData._sum.finalAmount || 0;
    const revenueChange =
      prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0;

    const totalSales = salesData._count || 0;
    const prevSales = prevSalesData._count || 0;
    const salesChange =
      prevSales > 0 ? ((totalSales - prevSales) / prevSales) * 100 : 0;

    // Get products sold count
    const productsSold = await prisma.saleItem.aggregate({
      where: {
        sale: {
          shopId,
          status: "COMPLETED",
          createdAt: { gte: startDate },
        },
      },
      _sum: { quantity: true },
    });

    const prevProductsSold = await prisma.saleItem.aggregate({
      where: {
        sale: {
          shopId,
          status: "COMPLETED",
          createdAt: { gte: prevStartDate, lt: startDate },
        },
      },
      _sum: { quantity: true },
    });

    const totalProductsSold = productsSold._sum.quantity || 0;
    const prevTotalProductsSold = prevProductsSold._sum.quantity || 0;
    const productsSoldChange =
      prevTotalProductsSold > 0
        ? ((totalProductsSold - prevTotalProductsSold) /
            prevTotalProductsSold) *
          100
        : 0;

    // Average order value
    const avgOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0;
    const prevAvgOrderValue = prevSales > 0 ? prevRevenue / prevSales : 0;
    const avgOrderValueChange =
      prevAvgOrderValue > 0
        ? ((avgOrderValue - prevAvgOrderValue) / prevAvgOrderValue) * 100
        : 0;

    sendSuccess(
      res,
      {
        totalRevenue,
        revenueChange,
        totalSales,
        salesChange,
        totalProductsSold,
        productsSoldChange,
        avgOrderValue,
        avgOrderValueChange,
      },
      "Analytics fetched successfully",
      200
    );
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * Get Sales Trend Data
 */
export async function getSalesTrend(req: Request, res: Response) {
  try {
    const { period = "30" } = req.query;
    const days = parseInt(period as string);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const shopId = req.user?.shopId;

    const sales = await prisma.sale.findMany({
      where: {
        shopId,
        status: "COMPLETED",
        createdAt: { gte: startDate },
      },
      select: {
        createdAt: true,
        finalAmount: true,
      },
      orderBy: { createdAt: "asc" },
    });

    // Group sales by date
    const salesByDate: { [key: string]: { sales: number; revenue: number } } =
      {};

    sales.forEach((sale) => {
      const date = sale.createdAt.toISOString().split("T")[0];
      if (!salesByDate[date]) {
        salesByDate[date] = { sales: 0, revenue: 0 };
      }
      salesByDate[date].sales += 1;
      salesByDate[date].revenue += sale.finalAmount;
    });

    const trendData = Object.entries(salesByDate).map(([date, data]) => ({
      date,
      sales: data.sales,
      revenue: data.revenue,
    }));

    sendSuccess(res, trendData, "Sales trend fetched successfully", 200);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * Get Top Products
 */
export async function getTopProducts(req: Request, res: Response) {
  try {
    const { period = "30", limit = "5" } = req.query;
    const days = parseInt(period as string);
    const limitNum = parseInt(limit as string);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const shopId = req.user?.shopId;

    const topProducts = await prisma.saleItem.groupBy({
      by: ["productId"],
      where: {
        sale: {
          shopId,
          status: "COMPLETED",
          createdAt: { gte: startDate },
        },
      },
      _sum: {
        quantity: true,
        totalPrice: true,
      },
      orderBy: {
        _sum: {
          totalPrice: "desc",
        },
      },
      take: limitNum,
    });

    // Fetch product details
    const productsWithDetails = await Promise.all(
      topProducts.map(async (item) => {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
          select: {
            id: true,
            name: true,
            sku: true,
            price: true,
          },
        });
        return {
          product,
          quantitySold: item._sum.quantity || 0,
          revenue: item._sum.totalPrice || 0,
        };
      })
    );

    sendSuccess(
      res,
      productsWithDetails,
      "Top products fetched successfully",
      200
    );
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * Get Low Stock Products
 */
export async function getLowStockProducts(req: Request, res: Response) {
  try {
    const shopId = req.user?.shopId;

    const lowStockProducts = await prisma.product.findMany({
      where: {
        shopId,
        isActive: true,
        stock: {
          lte: prisma.product.fields.minStock,
        },
      },
      select: {
        id: true,
        name: true,
        sku: true,
        stock: true,
        minStock: true,
        price: true,
        category: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        stock: "asc",
      },
      take: 10,
    });

    sendSuccess(
      res,
      lowStockProducts,
      "Low stock products fetched successfully",
      200
    );
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}

/**
 * Get Recent Activity
 */
export async function getRecentActivity(req: Request, res: Response) {
  try {
    const { limit = "10" } = req.query;
    const limitNum = parseInt(limit as string);
    const shopId = req.user?.shopId;

    const recentSales = await prisma.sale.findMany({
      where: {
        shopId,
      },
      select: {
        id: true,
        saleNumber: true,
        finalAmount: true,
        status: true,
        createdAt: true,
        customerName: true,
      },
      orderBy: { createdAt: "desc" },
      take: limitNum,
    });

    sendSuccess(res, recentSales, "Recent activity fetched successfully", 200);
  } catch (error: any) {
    return sendError(res, "Internal Server Error", 500, error.message);
  }
}
