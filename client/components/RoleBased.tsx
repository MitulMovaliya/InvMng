import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types";

interface RoleBasedProps {
  children: React.ReactNode;
  requiredRoles: UserRole[];
  fallback?: React.ReactNode;
}

export const RoleBased: React.FC<RoleBasedProps> = ({
  children,
  requiredRoles,
  fallback = null,
}) => {
  const { hasAnyRole } = useAuth();

  if (hasAnyRole(requiredRoles)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
};
