import mongoose, { Schema, type Model } from "mongoose";
import type { Bill } from "@/types";

export interface BillDocument {
  billId: string;
  billNumber: string;
  patientId: string;
  patientName: string;
  type: Bill["type"];
  patientDetails?: Bill["patientDetails"];
  items: Bill["items"];
  subtotal: number;
  gstAmount: number;
  total: number;
  paymentStatus: Bill["paymentStatus"];
  createdAt: string;
  visitDateTime?: string;
  qrCode: string;
  upiId: string;
  upiPaymentUrl?: string;
  prescriptionNotes?: string;
  doctorName?: string;
  doctorQualification?: string;
  doctorSpecialization?: string;
}

const BillSchema = new Schema<BillDocument>(
  {
    billId: { type: String, required: true, unique: true },
    billNumber: { type: String, required: true },
    patientId: { type: String, required: true },
    patientName: { type: String, required: true },
    type: { type: String, required: true },
    patientDetails: { type: Schema.Types.Mixed },
    items: { type: Schema.Types.Mixed, required: true },
    subtotal: { type: Number, required: true },
    gstAmount: { type: Number, required: true },
    total: { type: Number, required: true },
    paymentStatus: { type: String, required: true },
    createdAt: { type: String, required: true },
    visitDateTime: { type: String },
    qrCode: { type: String, required: true },
    upiId: { type: String, required: true },
    upiPaymentUrl: { type: String },
    prescriptionNotes: { type: String },
    doctorName: { type: String },
    doctorQualification: { type: String },
    doctorSpecialization: { type: String },
  },
  { collection: "bills" }
);

export function docToBill(doc: BillDocument): Bill {
  return {
    id: doc.billId,
    billNumber: doc.billNumber,
    patientId: doc.patientId,
    patientName: doc.patientName,
    type: doc.type,
    patientDetails: doc.patientDetails,
    items: doc.items,
    subtotal: doc.subtotal,
    gstAmount: doc.gstAmount,
    total: doc.total,
    paymentStatus: doc.paymentStatus,
    createdAt: doc.createdAt,
    visitDateTime: doc.visitDateTime,
    qrCode: doc.qrCode,
    upiId: doc.upiId,
    upiPaymentUrl: doc.upiPaymentUrl,
    prescriptionNotes: doc.prescriptionNotes,
    doctorName: doc.doctorName,
    doctorQualification: doc.doctorQualification,
    doctorSpecialization: doc.doctorSpecialization,
  };
}

export function getBillModel(): Model<BillDocument> {
  return (
    (mongoose.models.Bill as Model<BillDocument>) ||
    mongoose.model<BillDocument>("Bill", BillSchema)
  );
}
