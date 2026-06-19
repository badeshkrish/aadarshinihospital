import { getContent } from "@/lib/data";
import FullPageEditor from "@/components/FullPageEditor";

export const metadata = {
  title: "Website Editor - Aadarshini Hospital",
  description: "Full page online editor for Aadarshini Hospital website",
  robots: "noindex, nofollow",
};

export default async function EditorPage() {
  const content = await getContent();
  return <FullPageEditor initialContent={content} />;
}
