import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Medical Billing System",
  description: "Aadarshini Hospital medical billing, pharmacy and GST management",
  robots: { index: false, follow: false },
};

export default function ManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
