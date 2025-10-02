import React from "react";
import { Metadata } from "next";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export const metadata: Metadata = {
  title: "InvMng - Smart Inventory Management System | POS & Stock Control",
  description:
    "Streamline your business operations with InvMng - a comprehensive inventory management system with POS, real-time stock tracking, sales analytics, and purchase management. Perfect for retail stores, warehouses, and businesses of all sizes.",
  keywords: [
    "inventory management",
    "POS system",
    "stock management",
    "inventory tracking",
    "sales management",
    "purchase orders",
    "business management",
    "retail software",
    "warehouse management",
    "inventory software India",
  ],
  authors: [{ name: "InvMng Team" }],
  creator: "InvMng",
  publisher: "InvMng",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://invmng.com",
    siteName: "InvMng",
    title: "InvMng - Smart Inventory Management System",
    description:
      "Streamline your business with comprehensive inventory management, POS, and analytics. Start managing your stock efficiently today!",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "InvMng - Inventory Management System",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "InvMng - Smart Inventory Management System",
    description:
      "Comprehensive inventory management solution with POS, real-time tracking, and powerful analytics for your business.",
    images: ["/twitter-image.png"],
    creator: "@invmng",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "your-google-verification-code",
    // yandex: "your-yandex-verification-code",
    // yahoo: "your-yahoo-verification-code",
  },
};

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 min-h-screen">
        <Navbar />
        <main>{children}</main>
        <Footer />
      </div>
    </>
  );
}

export default Layout;
