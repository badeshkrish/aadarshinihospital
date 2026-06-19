import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Website Admin Panel",
  description: "Aadarshini Hospital website administration",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
