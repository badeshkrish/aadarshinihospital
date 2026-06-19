import { HOSPITAL_NAME, HOSPITAL_UPI_ID, DEFAULT_DOCTOR, mealTimingLabel } from "./constants";
import type { Bill, BillPatientDetails } from "@/types";

export function formatPatientDisplayName(
  prefix: string,
  name: string
): string {
  return `${prefix} ${name}`.trim();
}

export function buildUpiPaymentUrl(amount: number, note?: string): string {
  const params = new URLSearchParams({
    pa: HOSPITAL_UPI_ID,
    pn: HOSPITAL_NAME,
    am: amount.toFixed(2),
    cu: "INR",
  });
  if (note) params.set("tn", note);
  return `upi://pay?${params.toString()}`;
}

export function buildQrImageUrl(data: string, size = 220): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
}

export function buildBillShareText(bill: Bill): string {
  const p = bill.patientDetails;
  const patientLine = p
    ? `${p.prefix} ${p.name} (${p.patientId})`
    : `${bill.patientName} (${bill.patientId})`;

  return [
    `${HOSPITAL_NAME}`,
    `Bill No: ${bill.billNumber}`,
    `Type: ${bill.type}`,
    `Patient: ${patientLine}`,
    `Amount: ₹${bill.total}`,
    `Date: ${bill.visitDateTime || bill.createdAt}`,
    `Pay via UPI: ${HOSPITAL_UPI_ID}`,
    `Scan QR or use UPI ID to pay.`,
  ].join("\n");
}

export function buildPrescriptionText(
  bill: Bill,
  notes?: string
): string {
  const p = bill.patientDetails;
  const medicines = bill.items
    .filter((i) => i.name.trim())
    .map((i, idx) => {
      const timing = mealTimingLabel(i.mealTiming);
      const timingPart = timing ? ` — ${timing}` : "";
      return `${idx + 1}. ${i.name} — Qty: ${i.quantity}${timingPart}`;
    })
    .join("\n");

  return [
    HOSPITAL_NAME,
    "PRESCRIPTION",
    "─".repeat(32),
    `Date: ${bill.visitDateTime || bill.createdAt}`,
    p ? `Patient: ${p.prefix} ${p.name}` : `Patient: ${bill.patientName}`,
    p ? `Age/Sex: ${p.age} / ${p.sex}` : "",
    p?.diagnosis ? `Diagnosis: ${p.diagnosis}` : "",
    p?.symptoms?.length ? `Symptoms: ${p.symptoms.join(", ")}` : "",
    "",
    "Rx:",
    medicines || "—",
    notes ? `\nNotes: ${notes}` : "",
    "",
    `${bill.doctorName || DEFAULT_DOCTOR.name}`,
    bill.doctorSpecialization || DEFAULT_DOCTOR.specialization,
    bill.doctorQualification || DEFAULT_DOCTOR.qualification,
  ]
    .filter(Boolean)
    .join("\n");
}

export function openWhatsAppShare(text: string, phone?: string) {
  const url = phone
    ? `https://wa.me/91${phone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(text)}`
    : `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

export function openSmsShare(text: string, phone?: string) {
  const body = encodeURIComponent(text);
  const url = phone
    ? `sms:${phone}?body=${body}`
    : `sms:?body=${body}`;
  window.location.href = url;
}

export function openEmailShare(subject: string, body: string, email?: string) {
  const url = `mailto:${email || ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = url;
}

export function printDocument(html: string, title: string, autoPrint = true) {
  const win = window.open("", "_blank", "noopener,noreferrer");
  if (!win) return;
  win.document.write(`<!DOCTYPE html><html><head><title>${title}</title>
    <style>body{font-family:Arial,sans-serif;padding:24px;max-width:720px;margin:0 auto;line-height:1.5}
    h1{font-size:20px;margin:0 0 8px}table{width:100%;border-collapse:collapse;margin:12px 0}
    th,td{border:1px solid #ccc;padding:6px 8px;text-align:left;font-size:13px}
    .muted{color:#555;font-size:13px}</style></head><body>${html}</body></html>`);
  win.document.close();
  const trigger = () => {
    win.focus();
    if (autoPrint) win.print();
  };
  win.onload = trigger;
  if (autoPrint) setTimeout(trigger, 500);
}

export {
  billToPrintHtml,
  billToPrintData,
  billDataToPrintHtml,
  handlePrintBill,
  prescriptionToPrintHtml,
  stockToPrintHtml,
  printBill,
  printPrescription,
  printStockBill,
  downloadBillPdf,
  downloadPrescriptionPdf,
  downloadStockPdf,
} from "./document-export";

export function defaultVisitDateTime() {
  const now = new Date();
  return {
    visitDate: now.toISOString().split("T")[0],
    visitTime: now.toTimeString().slice(0, 5),
    visitDateTime: `${now.toISOString().split("T")[0]} ${now.toTimeString().slice(0, 5)}`,
  };
}

export function combineVisitDateTime(date: string, time: string): string {
  return `${date} ${time}`;
}

export function patientDetailsFromForm(form: {
  patientId: string;
  prefix: BillPatientDetails["prefix"];
  name: string;
  age: string;
  sex: BillPatientDetails["sex"];
  address: string;
  contactNo: string;
  symptoms: string[];
  diagnosis: string;
  vitals: BillPatientDetails["vitals"];
  visitDate: string;
  visitTime: string;
}): BillPatientDetails {
  return {
    patientId: form.patientId,
    prefix: form.prefix,
    name: form.name,
    age: form.age,
    sex: form.sex,
    address: form.address,
    contactNo: form.contactNo,
    symptoms: form.symptoms,
    diagnosis: form.diagnosis,
    vitals: form.vitals,
    visitDate: form.visitDate,
    visitTime: form.visitTime,
  };
}
