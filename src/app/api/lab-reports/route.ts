import { NextResponse } from "next/server";
import { getLabReports } from "@/lib/data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const patientId = searchParams.get("patientId");
  const reports = await getLabReports();

  if (patientId) {
    return NextResponse.json(reports.filter((r) => r.patientId === patientId));
  }
  return NextResponse.json(reports);
}
