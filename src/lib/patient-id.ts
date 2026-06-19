import { getBills, getPatients } from "@/lib/data";
import { listBills } from "@/lib/bill-store";

const PATIENT_ID_PATTERN = /^AH(\d+)$/i;

function maxFromIds(ids: string[]): number {
  let max = 0;
  for (const id of ids) {
    const match = id.trim().match(PATIENT_ID_PATTERN);
    if (match) {
      max = Math.max(max, parseInt(match[1], 10));
    }
  }
  return max;
}

export function formatPatientId(num: number): string {
  return `AH${String(num).padStart(4, "0")}`;
}

export async function getNextPatientId(): Promise<string> {
  const idSet: string[] = [];

  try {
    const bills = await listBills();
    idSet.push(...bills.map((b) => b.patientId));
  } catch {
    const bills = await getBills();
    idSet.push(...bills.map((b) => b.patientId));
  }

  try {
    const patients = await getPatients();
    idSet.push(...patients.map((p) => p.patientId));
  } catch {
    // ignore
  }

  const nextNum = maxFromIds(idSet) + 1;
  return formatPatientId(nextNum);
}
