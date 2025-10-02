"use client";

import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: UserRole[];
  fallbackPath?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRoles,
  fallbackPath = "/login",
}) => {
  const { user, isLoading, isAuthenticated, hasAnyRole } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      // If not authenticated, redirect to login
      if (!isAuthenticated) {
        router.push(fallbackPath);
        return;
      }

      // If specific roles are required, check if user has permission
      if (requiredRoles && !hasAnyRole(requiredRoles)) {
        router.push("/dashboard"); // Redirect to dashboard if user doesn't have required role
        return;
      }
    }
  }, [isLoading, isAuthenticated, hasAnyRole, requiredRoles, router, fallbackPath]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-primary-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-accent-orange"></div>
      </div>
    );
  }

  // Don't render children if not authenticated or doesn't have required roles
  if (!isAuthenticated || (requiredRoles && !hasAnyRole(requiredRoles))) {
    return null;
  }

  return <>{children}</>;
};
