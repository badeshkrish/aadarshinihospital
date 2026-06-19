import { NextResponse } from "next/server";
import { getPrescriptions } from "@/lib/data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const patientId = searchParams.get("patientId");
  const prescriptions = await getPrescriptions();

  if (patientId) {
    return NextResponse.json(
      prescriptions.filter((p) => p.patientId === patientId)
    );
  }
  return NextResponse.json(prescriptions);
}
