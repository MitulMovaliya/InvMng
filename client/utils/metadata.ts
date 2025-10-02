import { Metadata } from "next";

export function generateMetadata({
  title,
  description,
  keywords,
  path = "/",
}: {
  title: string;
  description: string;
  keywords?: string[];
  path?: string;
}): Metadata {
  const siteName = "Inventory Management System";
  const fullTitle = `${title} | ${siteName}`;
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const url = `${baseUrl}${path}`;

  return {
    title: fullTitle,
    description,
    keywords: keywords || [
      "inventory management",
      "POS system",
      "stock management",
    ],
    openGraph: {
      type: "website",
      locale: "en_IN",
      url,
      title: fullTitle,
      description,
      siteName,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}
