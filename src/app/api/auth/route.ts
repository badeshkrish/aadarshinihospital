import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  MANAGEMENT_SESSION_COOKIE,
  verifyAdminCredentials,
  verifyManagementCredentials,
} from "@/lib/admin-auth-server";

const sessionOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 60 * 60 * 24 * 7,
  path: "/",
};

export async function POST(request: Request) {
  const { username, password, type } = await request.json();

  if (type === "management") {
    if (verifyManagementCredentials(username, password)) {
      const res = NextResponse.json({ success: true, role: "management" });
      res.cookies.set(MANAGEMENT_SESSION_COOKIE, "1", sessionOptions);
      return res;
    }
  } else if (verifyAdminCredentials(username, password)) {
    const res = NextResponse.json({ success: true, role: "admin" });
    res.cookies.set(ADMIN_SESSION_COOKIE, "1", sessionOptions);
    return res;
  }

  return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
}

export async function DELETE(request: Request) {
  const { type } = await request.json().catch(() => ({ type: "admin" }));
  const res = NextResponse.json({ success: true });
  if (type === "management") {
    res.cookies.delete(MANAGEMENT_SESSION_COOKIE);
  } else {
    res.cookies.delete(ADMIN_SESSION_COOKIE);
  }
  return res;
}
