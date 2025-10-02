import { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { UserRole } from "@/types";

export const metadata: Metadata = {
  title: "Categories | Inventory Management System",
  description:
    "Manage product categories and organize your inventory efficiently",
  keywords: [
    "categories",
    "product categories",
    "inventory organization",
    "catalog management",
  ],
};

export default function CategoriesLayout({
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
