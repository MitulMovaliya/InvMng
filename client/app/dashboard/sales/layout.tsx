import { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { UserRole } from "@/types";

export const metadata: Metadata = {
  title: "Sales | Inventory Management System",
  description:
    "View and manage sales transactions, customer purchases, and sales history",
  keywords: [
    "sales",
    "transactions",
    "sales history",
    "customer purchases",
    "invoices",
  ],
};

export default function SalesLayout({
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
