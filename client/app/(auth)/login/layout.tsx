import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login - InvMng | Access Your Inventory Management Dashboard",
  description:
    "Sign in to your InvMng account to manage inventory, track sales, process orders, and access powerful business analytics. Secure login for retail and warehouse management.",
  keywords: [
    "login",
    "sign in",
    "inventory login",
    "POS login",
    "business dashboard",
    "inventory management login",
    "secure login",
  ],
  openGraph: {
    title: "Login - InvMng",
    description:
      "Sign in to your inventory management dashboard and start managing your business efficiently.",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "Login - InvMng",
    description: "Access your inventory management dashboard securely.",
  },
  robots: {
    index: false, // Typically, you don't want login pages indexed
    follow: true,
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
