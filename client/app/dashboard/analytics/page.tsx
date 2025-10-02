"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Package,
  Calendar,
  AlertTriangle,
  Download,
} from "lucide-react";
import {
  getDashboardAnalytics,
  getSalesTrend,
  getTopProducts,
  getLowStockProducts,
  getRecentActivity,
  AnalyticsData,
  TopProduct,
  LowStockProduct,
  RecentActivity,
} from "@/utils/api/analytics";
import toast from "react-hot-toast";

export default function AnalyticsPage() {
  const [period, setPeriod] = useState(30);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [lowStock, setLowStock] = useState<LowStockProduct[]>([]);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [analyticsData, topProductsData, lowStockData, activityData] =
        await Promise.all([
          getDashboardAnalytics(period),
          getTopProducts(period, 5),
          getLowStockProducts(),
          getRecentActivity(5),
        ]);

      setAnalytics(analyticsData);
      setTopProducts(topProductsData);
      setLowStock(lowStockData);
      setRecentActivity(activityData);
    } catch (error: any) {
      toast.error(error.message || "Failed to fetch analytics");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat("en-IN").format(value);
  };

  const formatPercentage = (value: number) => {
    const formatted = Math.abs(value).toFixed(1);
    return `${value >= 0 ? "+" : "-"}${formatted}%`;
  };

  const exportAnalytics = () => {
    if (!analytics) return;

    const csvData = [
      ["Metric", "Value", "Change (%)"],
      [
        "Total Revenue",
        formatCurrency(analytics.totalRevenue),
        formatPercentage(analytics.revenueChange),
      ],
      [
        "Total Sales",
        analytics.totalSales.toString(),
        formatPercentage(analytics.salesChange),
      ],
      [
        "Products Sold",
        analytics.totalProductsSold.toString(),
        formatPercentage(analytics.productsSoldChange),
      ],
      [
        "Avg Order Value",
        formatCurrency(analytics.avgOrderValue),
        formatPercentage(analytics.avgOrderValueChange),
      ],
      [],
      ["Top Products", "Quantity Sold", "Revenue"],
      ...topProducts.map((p) => [
        p.product.name,
        p.quantitySold.toString(),
        formatCurrency(p.revenue),
      ]),
    ];

    const csvContent = csvData.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `analytics_${new Date().toISOString().split("T")[0]}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Analytics exported successfully");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-orange mx-auto"></div>
          <p className="mt-4 text-text-secondary">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Analytics Dashboard
          </h1>
          <p className="text-text-secondary">
            Monitor your business performance and insights
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(Number(e.target.value))}
            className="px-4 py-2 border border-border-subtle rounded-lg focus:ring-2 focus:ring-accent-orange focus:border-transparent"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 3 months</option>
            <option value="365">Last year</option>
          </select>
          <button
            onClick={exportAnalytics}
            className="flex items-center gap-2 px-4 py-2 border border-border-subtle rounded-lg hover:bg-primary-elevated transition-colors"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-secondary">
                  Total Revenue
                </p>
                <p className="text-2xl font-bold text-text-primary">
                  {formatCurrency(analytics.totalRevenue)}
                </p>
                <div className="flex items-center mt-2">
                  {analytics.revenueChange >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                  )}
                  <span
                    className={`text-sm ${
                      analytics.revenueChange >= 0
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {formatPercentage(analytics.revenueChange)}
                  </span>
                </div>
              </div>
              <DollarSign className="h-8 w-8 text-accent-orange" />
            </div>
          </div>

          <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-secondary">
                  Total Sales
                </p>
                <p className="text-2xl font-bold text-text-primary">
                  {formatNumber(analytics.totalSales)}
                </p>
                <div className="flex items-center mt-2">
                  {analytics.salesChange >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                  )}
                  <span
                    className={`text-sm ${
                      analytics.salesChange >= 0
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {formatPercentage(analytics.salesChange)}
                  </span>
                </div>
              </div>
              <ShoppingCart className="h-8 w-8 text-accent-orange" />
            </div>
          </div>

          <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-secondary">
                  Products Sold
                </p>
                <p className="text-2xl font-bold text-text-primary">
                  {formatNumber(analytics.totalProductsSold)}
                </p>
                <div className="flex items-center mt-2">
                  {analytics.productsSoldChange >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                  )}
                  <span
                    className={`text-sm ${
                      analytics.productsSoldChange >= 0
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {formatPercentage(analytics.productsSoldChange)}
                  </span>
                </div>
              </div>
              <Package className="h-8 w-8 text-accent-orange" />
            </div>
          </div>

          <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-secondary">
                  Avg. Order Value
                </p>
                <p className="text-2xl font-bold text-text-primary">
                  {formatCurrency(analytics.avgOrderValue)}
                </p>
                <div className="flex items-center mt-2">
                  {analytics.avgOrderValueChange >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                  )}
                  <span
                    className={`text-sm ${
                      analytics.avgOrderValueChange >= 0
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {formatPercentage(analytics.avgOrderValueChange)}
                  </span>
                </div>
              </div>
              <BarChart3 className="h-8 w-8 text-accent-orange" />
            </div>
          </div>
        </div>
      )}

      {/* Additional Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Products */}
        <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-accent-orange" />
            Top Products
          </h3>
          {topProducts.length > 0 ? (
            <div className="space-y-3">
              {topProducts.map((item, index) => (
                <div
                  key={item.product.id}
                  className="flex items-center justify-between p-3 bg-primary-elevated rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 bg-accent-orange text-white rounded-full text-sm font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-text-primary">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {item.quantitySold} sold
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-text-primary">
                      {formatCurrency(item.revenue)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-48 text-text-secondary">
              <div className="text-center">
                <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No sales data available</p>
              </div>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-accent-orange" />
            Recent Activity
          </h3>
          {recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="p-3 bg-primary-elevated rounded-lg"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-text-primary">
                        {activity.saleNumber}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {activity.customerName || "Walk-in Customer"}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {new Date(activity.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-text-primary">
                        {formatCurrency(activity.finalAmount)}
                      </p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          activity.status === "COMPLETED"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {activity.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-48 text-text-secondary">
              <div className="text-center">
                <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No recent activity</p>
              </div>
            </div>
          )}
        </div>

        {/* Low Stock Alert */}
        <div className="bg-primary-card rounded-lg border border-border-subtle p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Low Stock Alert
          </h3>
          {lowStock.length > 0 ? (
            <div className="space-y-3">
              {lowStock.map((product) => (
                <div
                  key={product.id}
                  className="p-3 bg-red-50 border border-red-200 rounded-lg"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-text-primary">
                        {product.name}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {product.category.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-red-600">
                        {product.stock} left
                      </p>
                      <p className="text-xs text-text-secondary">
                        Min: {product.minStock}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-48 text-text-secondary">
              <div className="text-center">
                <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">All products in stock</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
