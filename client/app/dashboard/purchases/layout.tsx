import { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { UserRole } from "@/types";

export const metadata: Metadata = {
  title: "Purchases | Inventory Management System",
  description:
    "Track and manage inventory purchases, supplier orders, and purchase history",
  keywords: [
    "purchases",
    "purchase orders",
    "suppliers",
    "procurement",
    "inventory purchases",
  ],
};

export default function PurchasesLayout({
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
