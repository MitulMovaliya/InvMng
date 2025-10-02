import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign Up - InvMng | Create Your Free Inventory Management Account",
  description:
    "Create your free InvMng account and start managing your business inventory today. Get instant access to POS, stock tracking, sales analytics, and more. Join thousands of businesses using InvMng.",
  keywords: [
    "sign up",
    "create account",
    "register",
    "inventory management signup",
    "free trial",
    "business registration",
    "new account",
    "get started",
  ],
  openGraph: {
    title: "Sign Up - InvMng",
    description:
      "Create your free account and start managing your inventory efficiently. Easy setup, powerful features.",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "Sign Up - InvMng",
    description:
      "Join InvMng today and transform your inventory management experience.",
  },
  robots: {
    index: false, // Typically, you don't want signup pages indexed
    follow: true,
  },
};

export default function SignUpLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
