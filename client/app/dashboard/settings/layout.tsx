import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings | Inventory Management System",
  description:
    "Configure your account settings, business information, security preferences, and notifications",
  keywords: [
    "settings",
    "account settings",
    "business settings",
    "security settings",
    "profile settings",
    "notifications",
  ],
};

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
