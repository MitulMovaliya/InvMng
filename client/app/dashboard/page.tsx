"use client";

import React, { useEffect, useState } from "react";
import {
  TrendingUp,
  Package,
  ShoppingCart,
  AlertTriangle,
  DollarSign,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { RoleBased } from "@/components/RoleBased";
import { StatsCard } from "@/components/StatsCard";
import { LoadingSpinner, LoadingSkeleton } from "@/components/Loading";
import { QuickActionButton } from "@/components/QuickActionButton";
import {
  getDashboardAnalytics,
  getLowStockProducts,
  getRecentActivity,
} from "@/utils/api/analytics";
import toast from "react-hot-toast";
import Link from "next/link";
import { UserRole } from "@/types";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);
  const [lowStock, setLowStock] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [analyticsData, lowStockData, activityData] = await Promise.all([
        getDashboardAnalytics(30),
        getLowStockProducts(),
        getRecentActivity(5),
      ]);

      setAnalytics(analyticsData);
      setLowStock(lowStockData);
      setRecentActivity(activityData);
    } catch (error: any) {
      toast.error(error.message || "Failed to fetch dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return <LoadingSkeleton count={4} height="h-32" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-text-primary text-3xl font-bold">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="text-text-secondary mt-2">
          Here's what's happening with your business today.
        </p>
      </div>

      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Revenue"
            value={formatCurrency(analytics.totalRevenue)}
            change={analytics.revenueChange}
            changeType={analytics.revenueChange >= 0 ? "positive" : "negative"}
            icon={DollarSign}
            color="green"
          />
          <StatsCard
            title="Total Sales"
            value={analytics.totalSales.toString()}
            change={analytics.salesChange}
            changeType={analytics.salesChange >= 0 ? "positive" : "negative"}
            icon={ShoppingCart}
            color="blue"
          />
          <StatsCard
            title="Products Sold"
            value={analytics.totalProductsSold.toString()}
            change={analytics.productsSoldChange}
            changeType={
              analytics.productsSoldChange >= 0 ? "positive" : "negative"
            }
            icon={Package}
            color="orange"
          />
          <StatsCard
            title="Low Stock Items"
            value={lowStock.length.toString()}
            change={0}
            changeType="warning"
            icon={AlertTriangle}
            color="red"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text-primary">
              Quick Actions
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <RoleBased requiredRoles={[UserRole.OWNER, UserRole.STOCK_MANAGER]}>
              <QuickActionButton
                title="Add Product"
                description="Add new inventory"
                href="/dashboard/products"
                icon={Package}
              />
            </RoleBased>

            <RoleBased requiredRoles={[UserRole.OWNER, UserRole.CASHIER]}>
              <QuickActionButton
                title="New Sale"
                description="Process a sale"
                href="/dashboard/pos"
                icon={ShoppingCart}
              />
            </RoleBased>

            <RoleBased requiredRoles={[UserRole.OWNER, UserRole.STOCK_MANAGER]}>
              <QuickActionButton
                title="Add Purchase"
                description="Record inventory purchase"
                href="/dashboard/purchase-order"
                icon={ShoppingCart}
              />
            </RoleBased>

            <RoleBased requiredRoles={[UserRole.OWNER, UserRole.STOCK_MANAGER]}>
              <QuickActionButton
                title="View Analytics"
                description="Business insights"
                href="/dashboard/analytics"
                icon={TrendingUp}
              />
            </RoleBased>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text-primary">
              Recent Activity
            </h3>
            <Link
              href="/dashboard/sales"
              className="text-sm text-accent-orange hover:text-accent-orange/80 flex items-center gap-1"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentActivity.length > 0 ? (
              recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between py-2 border-b border-border-subtle last:border-b-0"
                >
                  <div>
                    <p className="text-sm text-text-primary font-medium">
                      {activity.saleNumber}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {activity.customerName || "Walk-in Customer"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-text-primary">
                      {formatCurrency(activity.finalAmount)}
                    </p>
                    <span className="text-xs text-text-secondary">
                      {formatDate(activity.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-text-secondary text-center py-4">
                No recent activity
              </p>
            )}
          </div>
        </Card>
      </div>

      {lowStock.length > 0 && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Low Stock Alerts
            </h3>
            <Link
              href="/dashboard/products"
              className="text-sm text-accent-orange hover:text-accent-orange/80 flex items-center gap-1"
            >
              Manage Products <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lowStock.slice(0, 6).map((product) => (
              <div
                key={product.id}
                className="p-4 bg-red-50 border border-red-200 rounded-lg"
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
        </Card>
      )}
    </div>
  );
}
