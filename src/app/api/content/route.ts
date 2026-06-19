import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import {
  loadContent,
  persistContent,
  getContentStorageMode,
} from "@/lib/content-store";
import { ADMIN_SESSION_COOKIE } from "@/lib/admin-auth-server";
import type { HospitalContent } from "@/types";

const ADMIN_PANEL_SAVE_HEADER = "admin-panel";

function preserveActivitiesOffers(
  incoming: HospitalContent,
  existing: HospitalContent
): HospitalContent {
  return {
    ...incoming,
    activitiesOffers: existing.activitiesOffers ?? incoming.activitiesOffers,
    dailyActivities: existing.dailyActivities ?? incoming.dailyActivities,
    offers: existing.offers ?? incoming.offers,
  };
}

export async function GET() {
  try {
    const content = await loadContent();
    return NextResponse.json(content);
  } catch (error) {
    console.error("[content] GET failed:", error);
    return NextResponse.json({ error: "Failed to load content" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const cookieStore = await cookies();
    const adminSession = cookieStore.get(ADMIN_SESSION_COOKIE);

    if (!adminSession?.value) {
      return NextResponse.json(
        { error: "Admin login required to save content." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as HospitalContent;
    const saveSource = request.headers.get("x-content-save-source");
    const existing = await loadContent();

    const contentToSave =
      saveSource === ADMIN_PANEL_SAVE_HEADER
        ? body
        : preserveActivitiesOffers(body, existing);

    await persistContent(contentToSave);
    revalidatePath("/", "layout");
    revalidatePath("/activities");

    const storage = await getContentStorageMode();
    return NextResponse.json({ success: true, storage });
  } catch (error) {
    console.error("[content] PUT failed:", error);
    const message =
      error instanceof Error ? error.message : "Failed to save content";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
