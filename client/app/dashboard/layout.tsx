import Sidebar from "@/components/Sidebar";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { UserRole } from "@/types";
import React from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard | Inventory Management System",
  description:
    "Manage your inventory, sales, purchases, and staff from one centralized dashboard",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute
      requiredRoles={[UserRole.OWNER, UserRole.CASHIER, UserRole.STOCK_MANAGER]}
    >
      <Sidebar>{children}</Sidebar>
    </ProtectedRoute>
  );
}
