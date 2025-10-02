import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/contexts/AuthContext";

export const metadata: Metadata = {
  title: "Inventory Management System | Smart POS & Stock Management",
  description:
    "Complete inventory management solution with POS, sales tracking, purchase orders, staff management, and real-time analytics. Manage your business efficiently with our modern inventory system.",
  keywords: [
    "inventory management",
    "POS system",
    "stock management",
    "sales tracking",
    "purchase orders",
    "business analytics",
    "inventory software",
    "retail management",
  ],

  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Inventory Management System",
    title: "Inventory Management System | Smart POS & Stock Management",
    description:
      "Complete inventory management solution with POS, sales tracking, and analytics",
  },
  twitter: {
    card: "summary_large_image",
    title: "Inventory Management System",
    description: "Smart POS & Stock Management Solution",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <AuthProvider>
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 4000,
              style: {
                background: "#1f2937", // gray-800
                color: "#fff",
                border: "1px solid #374151", // gray-700
              },
              success: {
                iconTheme: {
                  primary: "#10b981", // green-500
                  secondary: "#fff",
                },
              },
              error: {
                iconTheme: {
                  primary: "#ef4444", // red-500
                  secondary: "#fff",
                },
              },
              loading: {
                iconTheme: {
                  primary: "#3b82f6", // blue-500
                  secondary: "#fff",
                },
              },
            }}
          />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
