import type { HospitalContent } from "@/types";

export const ADMIN_PANEL_SAVE_SOURCE = "admin-panel";

export async function saveSiteContent(
  content: HospitalContent,
  options?: { activitiesEditable?: boolean }
): Promise<{ ok: boolean; error?: string; storage?: string }> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (options?.activitiesEditable) {
      headers["X-Content-Save-Source"] = ADMIN_PANEL_SAVE_SOURCE;
    }

    const res = await fetch("/api/content", {
      method: "PUT",
      headers,
      credentials: "include",
      body: JSON.stringify(content),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return {
        ok: false,
        error: data.error || "Failed to save. Please log in to admin again.",
      };
    }

    return { ok: true, storage: data.storage };
  } catch {
    return { ok: false, error: "Failed to save. Check your connection." };
  }
}
