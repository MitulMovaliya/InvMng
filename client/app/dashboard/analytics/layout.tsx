import { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { UserRole } from "@/types";

export const metadata: Metadata = {
  title: "Analytics | Inventory Management System",
  description:
    "View detailed business analytics, sales trends, top products, and performance metrics",
  keywords: [
    "business analytics",
    "sales analytics",
    "inventory analytics",
    "performance metrics",
    "sales trends",
    "top products",
    "business insights",
  ],
};

export default function AnalyticsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute requiredRoles={[UserRole.OWNER, UserRole.STOCK_MANAGER]}>
      {children}
    </ProtectedRoute>
  );
}
