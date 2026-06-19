import { getContent } from "@/lib/data";
import AdminPanel from "@/components/AdminPanel";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Panel - Aadarshini Hospital",
  robots: "noindex, nofollow",
};

export default async function AdminPage() {
  const content = await getContent();
  const contentWithServices = {
    ...content,
    services: content.services ?? [],
  };
  return <AdminPanel initialContent={contentWithServices} />;
}
