import { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { UserRole } from "@/types";

export const metadata: Metadata = {
  title: "POS - Point of Sale | Inventory Management System",
  description:
    "Process sales transactions quickly with our intuitive point of sale system",
  keywords: [
    "POS",
    "point of sale",
    "sales terminal",
    "checkout",
    "transaction processing",
  ],
};

export default function POSLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute requiredRoles={[UserRole.OWNER, UserRole.CASHIER]}>
      {children}
    </ProtectedRoute>
  );
}
