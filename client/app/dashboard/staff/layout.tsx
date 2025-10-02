import { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { UserRole } from "@/types";

export const metadata: Metadata = {
  title: "Staff Management | Inventory Management System",
  description:
    "Manage staff members, roles, permissions, and access control for your inventory system",
  keywords: [
    "staff management",
    "employee management",
    "user roles",
    "access control",
    "team management",
    "permissions",
  ],
};

export default function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute requiredRoles={[UserRole.OWNER]}>{children}</ProtectedRoute>
  );
}
