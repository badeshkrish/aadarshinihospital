"use client";

import Image from "next/image";
import { Mail, MessageCircle, Phone, Download, FileText, Printer } from "lucide-react";
import type { Bill } from "@/types";
import {
  buildBillShareText,
  buildQrImageUrl,
  buildUpiPaymentUrl,
  openEmailShare,
  openSmsShare,
  openWhatsAppShare,
} from "@/lib/management/billing-utils";
import {
  downloadBillPdf,
  downloadPrescriptionPdf,
  handlePrintBill,
  printPrescription,
} from "@/lib/management/document-export";
import { mealTimingLabel } from "@/lib/management/constants";
import { HOSPITAL_UPI_ID } from "@/lib/management/constants";

interface BillInvoiceViewProps {
  bill: Bill;
  onClose: () => void;
}

export default function BillInvoiceView({ bill, onClose }: BillInvoiceViewProps) {
  const upiUrl = bill.upiPaymentUrl || buildUpiPaymentUrl(bill.total, bill.billNumber);
  const qrUrl = buildQrImageUrl(upiUrl);
  const shareText = buildBillShareText(bill);
  const contact = bill.patientDetails?.contactNo;
  const billLabel =
    bill.type === "OP" ? "OP Bill" : bill.type === "IP" ? "IP Bill" : "Pharmacy Bill";

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50 safe-area-pt"
      onClick={onClose}
    >
      <div
        className="card max-w-lg w-full rounded-t-2xl sm:rounded-xl max-h-[92vh] overflow-y-auto overscroll-contain safe-area-pb touch-manipulation"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl font-bold mb-1">{billLabel} — {bill.billNumber}</h3>
        <p className="text-sm text-muted mb-4">{bill.visitDateTime || bill.createdAt}</p>

        <div className="text-sm space-y-1 mb-4 bg-slate-50 rounded-lg p-3">
          <p><strong>{bill.patientName}</strong> ({bill.patientId})</p>
          {bill.patientDetails && (
            <>
              <p>Age: {bill.patientDetails.age} · Sex: {bill.patientDetails.sex} · {bill.patientDetails.contactNo}</p>
              <p>{bill.patientDetails.address}</p>
              {bill.patientDetails.symptoms.length > 0 && (
                <p>Symptoms: {bill.patientDetails.symptoms.join(", ")}</p>
              )}
              {bill.patientDetails.diagnosis && (
                <p><strong>Diagnosis:</strong> {bill.patientDetails.diagnosis}</p>
              )}
              <p className="text-xs text-muted">
                BP {bill.patientDetails.vitals.bp || "—"} mmHg · Wt {bill.patientDetails.vitals.weight || "—"} Kg ·
                Temp {bill.patientDetails.vitals.temperature || "—"} °F · Pulse {bill.patientDetails.vitals.pulse || "—"} bpm ·
                SpO2 {bill.patientDetails.vitals.spo2 || "—"}%
              </p>
            </>
          )}
        </div>

        {/* Mobile item list */}
        <div className="space-y-2 mb-4 sm:hidden">
          {bill.items.map((item, i) => (
            <div key={i} className="bg-slate-50 rounded-lg p-3 text-sm">
              <p className="font-medium">{item.name}</p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted mt-1">
                {mealTimingLabel(item.mealTiming) && (
                  <span>{mealTimingLabel(item.mealTiming)}</span>
                )}
                <span>Qty: {item.quantity}</span>
                <span className="font-semibold text-primary">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>

        <table className="w-full text-sm mb-4 hidden sm:table">
          <thead>
            <tr className="border-b">
              <th className="text-left py-1">Item</th>
              <th>Food</th>
              <th>Qty</th>
              <th className="text-right">Amt</th>
            </tr>
          </thead>
          <tbody>
            {bill.items.map((item, i) => (
              <tr key={i} className="border-b">
                <td className="py-1">{item.name}</td>
                <td className="text-xs text-muted text-center">
                  {mealTimingLabel(item.mealTiming) || "—"}
                </td>
                <td className="text-center">{item.quantity}</td>
                <td className="text-right">₹{(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border-t pt-3 space-y-1 text-sm mb-4">
          <div className="flex justify-between"><span>Subtotal</span><span>₹{bill.subtotal}</span></div>
          <div className="flex justify-between"><span>GST</span><span>₹{bill.gstAmount}</span></div>
          <div className="flex justify-between font-bold text-lg"><span>Total</span><span>₹{bill.total}</span></div>
        </div>

        <div className="bg-slate-50 rounded-xl p-4 text-center mb-4">
          <p className="text-sm font-semibold mb-2">Scan to Pay via UPI</p>
          <Image
            src={qrUrl}
            alt="UPI QR Code"
            width={200}
            height={200}
            unoptimized
            className="mx-auto rounded-lg border bg-white"
          />
          <p className="text-xs text-muted mt-2">UPI ID: <strong>{HOSPITAL_UPI_ID}</strong></p>
          <p className="text-xs text-muted">Amount: ₹{bill.total}</p>
        </div>

        <p className="text-xs text-muted mb-3">
          {bill.doctorName} — {bill.doctorSpecialization}
        </p>

        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            type="button"
            onClick={() => openWhatsAppShare(shareText, contact)}
            className="btn-outline text-sm justify-center min-h-11 touch-manipulation"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp
          </button>
          <button
            type="button"
            onClick={() => openSmsShare(shareText, contact)}
            className="btn-outline text-sm justify-center min-h-11 touch-manipulation"
          >
            <Phone className="w-4 h-4" /> SMS
          </button>
          <button
            type="button"
            onClick={() =>
              openEmailShare(
                `Bill ${bill.billNumber} - Aadarshini Hospital`,
                shareText
              )
            }
            className="btn-outline text-sm justify-center min-h-11 touch-manipulation"
          >
            <Mail className="w-4 h-4" /> Email
          </button>
          <button
            type="button"
            onClick={() => handlePrintBill(bill)}
            className="btn-outline text-sm justify-center min-h-11 touch-manipulation"
          >
            <Printer className="w-4 h-4" /> Print Bill
          </button>
          <button
            type="button"
            onClick={() => downloadBillPdf(bill)}
            className="btn-outline text-sm justify-center min-h-11 touch-manipulation"
          >
            <Download className="w-4 h-4" /> {billLabel} PDF
          </button>
          <button
            type="button"
            onClick={() => printPrescription(bill)}
            className="btn-secondary text-sm justify-center min-h-11 touch-manipulation"
          >
            <Printer className="w-4 h-4" /> Print Rx
          </button>
          <button
            type="button"
            onClick={() => downloadPrescriptionPdf(bill)}
            className="btn-secondary text-sm justify-center min-h-11 col-span-2 sm:col-span-1 touch-manipulation"
          >
            <FileText className="w-4 h-4" /> Prescription PDF
          </button>
        </div>

        <button type="button" onClick={onClose} className="btn-primary w-full justify-center">
          Close
        </button>
      </div>
    </div>
  );
}
