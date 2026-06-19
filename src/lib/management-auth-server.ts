import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { MANAGEMENT_SESSION_COOKIE } from "@/lib/admin-auth-server";

export async function requireManagementSession(): Promise<NextResponse | null> {
  const cookieStore = await cookies();
  if (!cookieStore.get(MANAGEMENT_SESSION_COOKIE)?.value) {
    return NextResponse.json(
      { error: "Medical billing login required." },
      { status: 401 }
    );
  }
  return null;
}
