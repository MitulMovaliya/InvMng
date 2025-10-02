"use client";
import React, { useState } from "react";
import {
  LayoutDashboard,
  Package,
  Tag,
  ShoppingCart,
  ShoppingBag,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types";

const getNavigationForRole = (role: UserRole) => {
  const baseNavigation = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      roles: [UserRole.OWNER, UserRole.CASHIER, UserRole.STOCK_MANAGER],
    },
    {
      name: "Products",
      href: "/dashboard/products",
      icon: Package,
      roles: [UserRole.OWNER, UserRole.STOCK_MANAGER, UserRole.CASHIER],
    },
    {
      name: "Categories",
      href: "/dashboard/categories",
      icon: Tag,
      roles: [UserRole.OWNER, UserRole.STOCK_MANAGER],
    },
    {
      name: "Sales",
      href: "/dashboard/sales",
      icon: ShoppingCart,
      roles: [UserRole.OWNER, UserRole.CASHIER],
    },
    {
      name: "POS",
      href: "/dashboard/pos",
      icon: ShoppingCart,
      roles: [UserRole.OWNER, UserRole.CASHIER],
    },
    {
      name: "Purchases",
      href: "/dashboard/purchases",
      icon: ShoppingBag,
      roles: [UserRole.OWNER, UserRole.STOCK_MANAGER],
    },
    {
      name: "Purchase Order",
      href: "/dashboard/purchase-order",
      icon: ShoppingBag,
      roles: [UserRole.OWNER, UserRole.STOCK_MANAGER],
    },
    {
      name: "Staff",
      href: "/dashboard/staff",
      icon: Users,
      roles: [UserRole.OWNER],
    },
    {
      name: "Analytics",
      href: "/dashboard/analytics",
      icon: BarChart3,
      roles: [UserRole.OWNER],
    },
    {
      name: "Settings",
      href: "/dashboard/settings",
      icon: Settings,
      roles: [UserRole.OWNER, UserRole.STOCK_MANAGER, UserRole.CASHIER],
    },
  ];

  return baseNavigation.filter((item) => item.roles.includes(role));
};

function Sidebar({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const navigation = getNavigationForRole(user?.role || UserRole.OWNER);

  const handleLogout = () => {
    logout();
  };
  return (
    <div className="min-h-screen bg-primary-background">
      <div className="flex flex-col inset-y-0 w-64 fixed">
        <div className="flex flex-col flex-grow bg-primary-background border-r border-border-subtle">
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-center h-16 border-b border-border-subtle">
              <h1 className="text-2xl font-bold text-accent-orange">InvMng</h1>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      isActive
                        ? "bg-accent-orange text-white"
                        : "text-text-secondary hover:bg-primary-elevated hover:text-text-primary"
                    }`}
                  >
                    <Icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-border-subtle">
              <button
                onClick={handleLogout}
                className="flex items-center w-full px-3 py-2 text-sm font-medium text-text-secondary hover:bg-primary-elevated hover:text-accent-red rounded-lg transition-colors"
              >
                <LogOut className="mr-3 h-5 w-5" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="ml-64 flex flex-col flex-1">
        <div className="sticky top-0 z-10 bg-primary-card shadow-sm border-b border-border-subtle">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <button
                  type="button"
                  className="lg:hidden p-2 rounded-md text-text-secondary hover:bg-primary-elevated"
                  // onClick={() => setSidebarOpen(true)}
                >
                  <Menu className="h-6 w-6" />
                </button>
                <h1 className="ml-4 lg:ml-0 text-lg font-semibold text-text-primary">
                  {/* {navigation.find((item: any) => item.href === pathname)?.name || 'Dashboard'} */}
                  Dashboard
                </h1>
              </div>

              <div className="flex items-center space-x-4">
                <div className="text-sm text-text-secondary">
                  Welcome back, {user?.firstName || "User"}
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-md text-text-secondary hover:bg-primary-elevated hover:text-accent-orange transition-colors"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 text-text-secondary">
          {children}
        </main>
      </div>
    </div>
  );
}

export default Sidebar;
