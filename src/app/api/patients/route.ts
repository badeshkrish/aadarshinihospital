import { NextResponse } from "next/server";
import {
  getPatients,
  savePatients,
  generateId,
  generatePatientId,
} from "@/lib/data";
import type { Patient } from "@/types";

export async function GET() {
  const patients = await getPatients();
  return NextResponse.json(patients);
}

export async function POST(request: Request) {
  const body = await request.json();
  const patients = await getPatients();

  const existing = patients.find(
    (p) => p.email === body.email || p.phone === body.phone
  );
  if (existing) {
    return NextResponse.json(
      { error: "Patient with this email or phone already exists" },
      { status: 400 }
    );
  }

  const newPatient: Patient = {
    id: generateId("pat"),
    patientId: generatePatientId(patients.length),
    name: body.name,
    email: body.email,
    phone: body.phone,
    password: body.password,
    dateOfBirth: body.dateOfBirth,
    gender: body.gender,
    address: body.address,
    registeredAt: new Date().toISOString().split("T")[0],
  };

  patients.push(newPatient);
  await savePatients(patients);
  return NextResponse.json(newPatient);
}
