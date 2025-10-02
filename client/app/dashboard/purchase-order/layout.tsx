import { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { UserRole } from "@/types";

export const metadata: Metadata = {
  title: "Purchase Order | Inventory Management System",
  description:
    "Create new purchase orders to restock your inventory from suppliers",
  keywords: [
    "purchase order",
    "restock",
    "suppliers",
    "inventory procurement",
    "order management",
  ],
};

export default function PurchaseOrderLayout({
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
