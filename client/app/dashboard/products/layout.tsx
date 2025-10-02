import { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { UserRole } from "@/types";

export const metadata: Metadata = {
  title: "Products | Inventory Management System",
  description:
    "Manage your product inventory, stock levels, pricing, and product categories",
  keywords: [
    "product management",
    "inventory",
    "stock management",
    "product catalog",
    "pricing",
  ],
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute
      requiredRoles={[UserRole.OWNER, UserRole.CASHIER, UserRole.STOCK_MANAGER]}
    >
      {children}
    </ProtectedRoute>
  );
}
