// API functions for analytics

export interface AnalyticsData {
  totalRevenue: number;
  revenueChange: number;
  totalSales: number;
  salesChange: number;
  totalProductsSold: number;
  productsSoldChange: number;
  avgOrderValue: number;
  avgOrderValueChange: number;
}

export interface SalesTrendData {
  date: string;
  sales: number;
  revenue: number;
}

export interface TopProduct {
  product: {
    id: string;
    name: string;
    sku: string;
    price: number;
  };
  quantitySold: number;
  revenue: number;
}

export interface LowStockProduct {
  id: string;
  name: string;
  sku: string;
  stock: number;
  minStock: number;
  price: number;
  category: {
    name: string;
  };
}

export interface RecentActivity {
  id: string;
  saleNumber: string;
  finalAmount: number;
  status: string;
  createdAt: string;
  customerName?: string;
}

export async function getDashboardAnalytics(
  period: number = 30
): Promise<AnalyticsData> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/analytics/dashboard?period=${period}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    try {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to fetch analytics");
    } catch (e) {
      throw new Error(`Failed to fetch analytics: ${response.statusText}`);
    }
  }

  const result = await response.json();
  return result.data;
}

export async function getSalesTrend(
  period: number = 30
): Promise<SalesTrendData[]> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/analytics/sales-trend?period=${period}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    try {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to fetch sales trend");
    } catch (e) {
      throw new Error(`Failed to fetch sales trend: ${response.statusText}`);
    }
  }

  const result = await response.json();
  return result.data;
}

export async function getTopProducts(
  period: number = 30,
  limit: number = 5
): Promise<TopProduct[]> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/analytics/top-products?period=${period}&limit=${limit}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    try {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to fetch top products");
    } catch (e) {
      throw new Error(`Failed to fetch top products: ${response.statusText}`);
    }
  }

  const result = await response.json();
  return result.data;
}

export async function getLowStockProducts(): Promise<LowStockProduct[]> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/analytics/low-stock`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    try {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to fetch low stock products");
    } catch (e) {
      throw new Error(
        `Failed to fetch low stock products: ${response.statusText}`
      );
    }
  }

  const result = await response.json();
  return result.data;
}

export async function getRecentActivity(
  limit: number = 10
): Promise<RecentActivity[]> {
  const token = localStorage.getItem("authToken");

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/analytics/recent-activity?limit=${limit}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    try {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to fetch recent activity");
    } catch (e) {
      throw new Error(
        `Failed to fetch recent activity: ${response.statusText}`
      );
    }
  }

  const result = await response.json();
  return result.data;
}
