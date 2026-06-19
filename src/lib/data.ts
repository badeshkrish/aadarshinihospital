import fs from "fs/promises";
import path from "path";
import { cache } from "react";
import type {
  HospitalContent,
  Patient,
  Appointment,
  LabReport,
  Prescription,
  Bill,
  PharmacyItem,
} from "@/types";

const DATA_DIR = path.join(process.cwd(), "data");

async function readJson<T>(filename: string): Promise<T> {
  const filePath = path.join(DATA_DIR, filename);
  const data = await fs.readFile(filePath, "utf-8");
  return JSON.parse(data) as T;
}

async function writeJson<T>(filename: string, data: T): Promise<void> {
  const filePath = path.join(DATA_DIR, filename);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export const getContent = cache(async (): Promise<HospitalContent> => {
  const { loadContent } = await import("@/lib/content-store");
  return loadContent();
});

export async function saveContent(content: HospitalContent): Promise<void> {
  const { persistContent } = await import("@/lib/content-store");
  await persistContent(content);
}

export async function getPatients(): Promise<Patient[]> {
  return readJson<Patient[]>("patients.json");
}

export async function savePatients(patients: Patient[]): Promise<void> {
  await writeJson("patients.json", patients);
}

export async function getAppointments(): Promise<Appointment[]> {
  return readJson<Appointment[]>("appointments.json");
}

export async function saveAppointments(appointments: Appointment[]): Promise<void> {
  await writeJson("appointments.json", appointments);
}

export async function getLabReports(): Promise<LabReport[]> {
  return readJson<LabReport[]>("lab-reports.json");
}

export async function saveLabReports(reports: LabReport[]): Promise<void> {
  await writeJson("lab-reports.json", reports);
}

export async function getPrescriptions(): Promise<Prescription[]> {
  return readJson<Prescription[]>("prescriptions.json");
}

export async function savePrescriptions(prescriptions: Prescription[]): Promise<void> {
  await writeJson("prescriptions.json", prescriptions);
}

export async function getBills(): Promise<Bill[]> {
  return readJson<Bill[]>("bills.json");
}

export async function saveBills(bills: Bill[]): Promise<void> {
  await writeJson("bills.json", bills);
}

export async function getPharmacyItems(): Promise<PharmacyItem[]> {
  return readJson<PharmacyItem[]>("pharmacy.json");
}

export async function savePharmacyItems(items: PharmacyItem[]): Promise<void> {
  await writeJson("pharmacy.json", items);
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generatePatientId(count: number): string {
  return `AH${String(count + 1).padStart(4, "0")}`;
}

export function generateBillNumber(type: string, count: number): string {
  const prefix = type === "OP" ? "OP" : type === "IP" ? "IP" : "PH";
  return `${prefix}-2026-${String(count + 1).padStart(3, "0")}`;
}
