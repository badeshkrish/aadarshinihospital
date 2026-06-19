import { getBills, saveBills, generateId, generateBillNumber } from "@/lib/data";
import { connectMongoDB, isMongoEnabled } from "@/lib/mongodb";
import { docToBill, getBillModel } from "@/lib/models/Bill";
import {
  buildUpiPaymentUrl,
  combineVisitDateTime,
  formatPatientDisplayName,
} from "@/lib/management/billing-utils";
import { DEFAULT_DOCTOR, HOSPITAL_UPI_ID } from "@/lib/management/constants";
import { getBillingSettings } from "@/lib/billing-settings-store";
import { getNextPatientId } from "@/lib/patient-id";
import type { Bill, BillFormState } from "@/types";

function vercelWriteError(): never {
  throw new Error(
    "Cannot save billing data on live site without MongoDB. Add MONGODB_URI in Vercel environment variables, then redeploy."
  );
}

function mergedBillItems(form: BillFormState) {
  const medicineItems = form.items.filter((item) => item.name.trim());
  const feeItems = (form.feeItems ?? [])
    .filter((fee) => fee.name.trim())
    .filter((fee) => fee.amount > 0)
    .map((fee) => ({
      name: fee.name.trim(),
      quantity: 1,
      price: fee.amount,
      gst: 0,
      mealTiming: "" as const,
    }));
  return [...medicineItems, ...feeItems];
}

function billFromForm(
  form: BillFormState,
  settings: Awaited<ReturnType<typeof getBillingSettings>>
): Omit<Bill, "id" | "billNumber" | "createdAt"> {
  const items = mergedBillItems(form);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const gstAmount = items.reduce(
    (sum, item) => sum + (item.price * item.quantity * item.gst) / 100,
    0
  );
  const total = Math.round((subtotal + gstAmount) * 100) / 100;
  const visitDateTime = combineVisitDateTime(form.visitDate, form.visitTime);
  const patientName = formatPatientDisplayName(form.prefix, form.name);

  return {
    patientId: form.patientId,
    patientName,
    type: form.type,
    patientDetails: {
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
    },
    items,
    subtotal,
    gstAmount: Math.round(gstAmount * 100) / 100,
    total,
    paymentStatus: form.paymentStatus,
    visitDateTime,
    qrCode: "",
    upiId: settings.upiId || HOSPITAL_UPI_ID,
    upiPaymentUrl: buildUpiPaymentUrl(total, `Bill ${form.type}`),
    prescriptionNotes: form.prescriptionNotes,
    doctorName: settings.doctorName || DEFAULT_DOCTOR.name,
    doctorQualification:
      settings.doctorQualification || DEFAULT_DOCTOR.qualification,
    doctorSpecialization:
      settings.doctorSpecialization || DEFAULT_DOCTOR.specialization,
  };
}

export async function listBills(): Promise<Bill[]> {
  if (isMongoEnabled()) {
    const conn = await connectMongoDB();
    if (conn) {
      const Model = getBillModel();
      const docs = await Model.find().sort({ createdAt: -1 }).lean();
      return docs.map((d) => docToBill(d as Parameters<typeof docToBill>[0]));
    }
  }
  return getBills();
}

function billDocFields(bill: Bill) {
  return {
    billNumber: bill.billNumber,
    patientId: bill.patientId,
    patientName: bill.patientName,
    type: bill.type,
    patientDetails: bill.patientDetails,
    items: bill.items,
    subtotal: bill.subtotal,
    gstAmount: bill.gstAmount,
    total: bill.total,
    paymentStatus: bill.paymentStatus,
    createdAt: bill.createdAt,
    visitDateTime: bill.visitDateTime,
    qrCode: bill.qrCode,
    upiId: bill.upiId,
    upiPaymentUrl: bill.upiPaymentUrl,
    prescriptionNotes: bill.prescriptionNotes,
    doctorName: bill.doctorName,
    doctorQualification: bill.doctorQualification,
    doctorSpecialization: bill.doctorSpecialization,
  };
}

export async function createBill(form: BillFormState): Promise<Bill> {
  const settings = await getBillingSettings();
  const existing = await listBills();
  const billNumber = generateBillNumber(form.type, existing.length);
  const patientId = form.patientId.trim() || (await getNextPatientId());
  const payload = billFromForm({ ...form, patientId }, settings);

  const bill: Bill = {
    id: generateId("bill"),
    billNumber,
    createdAt: form.visitDate,
    ...payload,
    qrCode: billNumber,
    upiPaymentUrl: buildUpiPaymentUrl(payload.total, billNumber),
  };

  if (isMongoEnabled()) {
    const conn = await connectMongoDB();
    if (conn) {
      const Model = getBillModel();
      await Model.create({
        billId: bill.id,
        ...billDocFields(bill),
      });
      return bill;
    }
    if (process.env.VERCEL) vercelWriteError();
  }

  if (process.env.VERCEL) vercelWriteError();

  const bills = await getBills();
  bills.push(bill);
  await saveBills(bills);
  return bill;
}

export async function updateBill(
  id: string,
  form: BillFormState
): Promise<Bill | null> {
  const existing = await listBills();
  const current = existing.find((b) => b.id === id);
  if (!current) return null;

  const settings = await getBillingSettings();
  const payload = billFromForm(form, settings);
  const bill: Bill = {
    ...current,
    ...payload,
    qrCode: current.qrCode,
    upiPaymentUrl: buildUpiPaymentUrl(payload.total, current.billNumber),
  };

  if (isMongoEnabled()) {
    const conn = await connectMongoDB();
    if (conn) {
      const Model = getBillModel();
      const doc = await Model.findOneAndUpdate(
        { billId: id },
        billDocFields(bill),
        { new: true }
      ).lean();
      if (!doc) return null;
      return docToBill(doc as Parameters<typeof docToBill>[0]);
    }
    if (process.env.VERCEL) vercelWriteError();
  }

  if (process.env.VERCEL) vercelWriteError();

  const bills = await getBills();
  const index = bills.findIndex((b) => b.id === id);
  if (index === -1) return null;
  bills[index] = bill;
  await saveBills(bills);
  return bill;
}

export async function deleteBill(id: string): Promise<boolean> {
  if (isMongoEnabled()) {
    const conn = await connectMongoDB();
    if (conn) {
      const Model = getBillModel();
      const result = await Model.deleteOne({ billId: id });
      return result.deletedCount > 0;
    }
    if (process.env.VERCEL) vercelWriteError();
  }

  if (process.env.VERCEL) vercelWriteError();

  const bills = await getBills();
  const filtered = bills.filter((b) => b.id !== id);
  if (filtered.length === bills.length) return false;
  await saveBills(filtered);
  return true;
}
