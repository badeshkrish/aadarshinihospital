import { NextResponse } from "next/server";
import { getNextPatientId } from "@/lib/patient-id";
import { requireManagementSession } from "@/lib/management-auth-server";

export async function GET() {
  const authError = await requireManagementSession();
  if (authError) return authError;

  try {
    const patientId = await getNextPatientId();
    return NextResponse.json({ patientId });
  } catch (error) {
    console.error("[next-patient-id] GET failed:", error);
    return NextResponse.json({ error: "Failed to generate patient ID" }, { status: 500 });
  }
}
