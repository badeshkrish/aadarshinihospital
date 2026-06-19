import { NextResponse } from "next/server";
import { getPatients } from "@/lib/data";

export async function POST(request: Request) {
  const { patientId, password } = await request.json();
  const patients = await getPatients();

  const patient = patients.find(
    (p) =>
      (p.patientId === patientId || p.email === patientId) &&
      p.password === password
  );

  if (!patient) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const { password: _, ...safePatient } = patient;
  return NextResponse.json(safePatient);
}
