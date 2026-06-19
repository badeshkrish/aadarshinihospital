import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_SESSION_COOKIE,
  MANAGEMENT_SESSION_COOKIE,
} from "@/lib/admin-auth-server";
import {
  getBillingSettings,
  saveBillingSettings,
} from "@/lib/billing-settings-store";
import {
  normalizeBillingSettings,
  type BillingSettings,
} from "@/lib/management/billing-settings";

async function requireBillingSettingsAuth(): Promise<NextResponse | null> {
  const cookieStore = await cookies();
  const hasManagement = Boolean(
    cookieStore.get(MANAGEMENT_SESSION_COOKIE)?.value
  );
  const hasAdmin = Boolean(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
  if (!hasManagement && !hasAdmin) {
    return NextResponse.json({ error: "Login required." }, { status: 401 });
  }
  return null;
}

export async function GET() {
  const authError = await requireBillingSettingsAuth();
  if (authError) return authError;

  try {
    const settings = await getBillingSettings();
    return NextResponse.json(settings);
  } catch (error) {
    console.error("[billing-settings] GET failed:", error);
    return NextResponse.json(
      { error: "Failed to load billing settings" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const authError = await requireBillingSettingsAuth();
  if (authError) return authError;

  try {
    const body = (await request.json()) as Partial<BillingSettings>;
    const settings = normalizeBillingSettings(body);
    await saveBillingSettings(settings);
    return NextResponse.json(settings);
  } catch (error) {
    console.error("[billing-settings] PUT failed:", error);
    const message =
      error instanceof Error ? error.message : "Failed to save billing settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
