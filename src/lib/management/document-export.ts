import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { Bill, BillItem, PharmacyItem } from "@/types";
import {
  HOSPITAL_NAME,
  HOSPITAL_UPI_ID,
  HOSPITAL_PRINT_LOGO,
  HOSPITAL_UPI_QR,
  HOSPITAL_TAGLINE,
  HOSPITAL_ADDRESS,
  HOSPITAL_PHONE,
  DEFAULT_DOCTOR,
  mealTimingLabel,
} from "./constants";

const PRINT_STYLES = `
  * { box-sizing: border-box; }
  body {
    font-family: Arial, Helvetica, sans-serif;
    padding: 20px;
    max-width: 800px;
    margin: 0 auto;
    color: #000;
    font-size: 13px;
    line-height: 1.45;
  }
  .header { text-align: center; margin-bottom: 20px; }
  .header-inner { text-align: center; margin-bottom: 15px; }
  .header-logo { width: 90px; height: auto; margin-bottom: 10px; }
  .header-address { margin: 4px 0; font-size: 12px; color: #334155; }
  .header-phone { margin: 4px 0; font-size: 12px; color: #334155; }
  .hospital-name {
    font-size: 28px;
    font-weight: bold;
    color: #004aad;
    margin: 0;
  }
  .tagline { margin: 6px 0 0; color: #334155; }
  .meta { margin: 12px 0; font-size: 12px; color: #475569; }
  h2, h3 { margin: 16px 0 8px; color: #004aad; font-size: 16px; }
  table { width: 100%; border-collapse: collapse; margin-top: 15px; }
  th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
  th { background: #f5f5f5; }
  .total {
    text-align: right;
    margin-top: 20px;
    font-size: 22px;
    font-weight: bold;
  }
  .subtotal { text-align: right; margin-top: 10px; font-size: 14px; color: #475569; }
  .sign { margin-top: 28px; border-top: 1px solid #ddd; padding-top: 12px; }
  .bill-divider { border: 0; border-top: 1px solid #ddd; margin: 20px 0 0; }
  .scan-pay { text-align: center; margin-top: 20px; }
  .scan-pay h4 { margin: 0 0 10px; font-size: 15px; color: #004aad; }
  .upi-qr { width: 140px; height: auto; }
  .bill-signature { margin-top: 30px; text-align: right; }
  .bill-footer-tagline { text-align: center; margin-top: 20px; }
  .muted { color: #64748b; font-size: 12px; }
  h1 { font-size: 22px; margin: 0 0 4px; color: #004aad; }
  h2 { font-size: 16px; margin: 16px 0 8px; color: #004aad; }
  @media print { body { padding: 0; } @page { margin: 12mm; } }
`;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function billPrintItems(bill: Bill): { name: string; qty: number; amount: number }[] {
  return bill.items
    .filter((item) => item.name.trim())
    .map((item) => ({
      name: item.name,
      qty: item.quantity,
      amount: item.price * item.quantity,
    }));
}

function printAssetUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (typeof window !== "undefined") {
    return `${window.location.origin}${normalized}`;
  }
  return normalized;
}

function billPrintHeaderHtml(title: string, billNumber?: string): string {
  const metaLine = billNumber
    ? `<p class="meta">${escapeHtml(title)} • Bill No: ${escapeHtml(billNumber)}</p>`
    : `<p class="meta">${escapeHtml(title)}</p>`;

  return `
    <div class="header">
      <div class="header-inner">
        <img
          src="${printAssetUrl(HOSPITAL_PRINT_LOGO)}"
          alt="Aadarshini Hospital"
          class="header-logo"
        />
        <div class="hospital-name">AADARSHINI HOSPITAL</div>
        <p class="tagline">${escapeHtml(HOSPITAL_TAGLINE)}</p>
        <p class="header-address">${escapeHtml(HOSPITAL_ADDRESS)}</p>
        <p class="header-phone">Phone: +91 ${escapeHtml(HOSPITAL_PHONE)}</p>
        ${metaLine}
      </div>
    </div>
  `;
}

function billPrintFooterHtml(): string {
  return `
    <hr class="bill-divider" />

    <div class="scan-pay">
      <h4>Scan &amp; Pay</h4>
      <img
        src="${printAssetUrl(HOSPITAL_UPI_QR)}"
        alt="UPI QR"
        class="upi-qr"
      />
      <p>UPI / Cash / Card Accepted</p>
    </div>

    <div class="bill-signature">
      <p>Authorized Signature</p>
    </div>

    <div class="bill-footer-tagline">
      <strong>${escapeHtml(HOSPITAL_TAGLINE)}</strong>
    </div>
  `;
}

function billTypeTitle(type: Bill["type"]): string {
  if (type === "OP") return "OP Billing Invoice";
  if (type === "IP") return "IP Billing Invoice";
  return "Pharmacy Billing Invoice";
}

function itemMealSuffix(item: BillItem): string {
  const label = mealTimingLabel(item.mealTiming);
  return label ? ` (${label})` : "";
}

export function billToPrintHtml(bill: Bill): string {
  const p = bill.patientDetails;
  const title = billTypeTitle(bill.type);
  const items = billPrintItems(bill)
    .map(
      (item) =>
        `<tr>
          <td>${escapeHtml(item.name)}</td>
          <td>${item.qty}</td>
          <td>₹${item.amount.toFixed(2)}</td>
        </tr>`
    )
    .join("");

  const gstLine =
    bill.gstAmount > 0
      ? `<p class="subtotal">Subtotal: ₹${bill.subtotal.toFixed(2)} · GST: ₹${bill.gstAmount.toFixed(2)}</p>`
      : "";

  return `
    ${billPrintHeaderHtml(title, bill.billNumber)}

    <h3>Patient Details</h3>
    <p><strong>Name:</strong> ${escapeHtml(bill.patientName)}</p>
    <p><strong>Patient ID:</strong> ${escapeHtml(bill.patientId)}</p>
    ${p ? `<p><strong>Age:</strong> ${escapeHtml(p.age || "—")}</p>` : ""}
    ${p ? `<p><strong>Sex:</strong> ${escapeHtml(p.sex || "—")}</p>` : ""}
    ${p ? `<p><strong>Phone:</strong> ${escapeHtml(p.contactNo || "—")}</p>` : ""}
    ${p?.address ? `<p><strong>Address:</strong> ${escapeHtml(p.address)}</p>` : ""}
    ${p?.diagnosis ? `<p><strong>Diagnosis:</strong> ${escapeHtml(p.diagnosis)}</p>` : ""}
    <p><strong>Payment:</strong> ${escapeHtml(bill.paymentStatus)}</p>
    <p><strong>Date:</strong> ${escapeHtml(bill.visitDateTime || bill.createdAt)}</p>

    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th>Qty</th>
          <th>Amount</th>
        </tr>
      </thead>
      <tbody>
        ${items || "<tr><td colspan='3'>No items</td></tr>"}
      </tbody>
    </table>

    ${gstLine}
    <div class="total">Total: ₹${bill.total.toFixed(2)}</div>
    ${billPrintFooterHtml()}
  `;
}

export interface BillPrintData {
  patientName: string;
  age?: string;
  sex?: string;
  phone?: string;
  items: { name: string; qty: number; amount: number }[];
  total: number;
}

export function billDataToPrintHtml(billData: BillPrintData): string {
  const items = billData.items
    .map(
      (item) =>
        `<tr>
          <td>${escapeHtml(item.name)}</td>
          <td>${item.qty}</td>
          <td>₹${Number(item.amount).toFixed(2)}</td>
        </tr>`
    )
    .join("");

  return `
    ${billPrintHeaderHtml("Aadarshini Hospital Bill")}

    <h3>Patient Details</h3>
    <p><strong>Name:</strong> ${escapeHtml(billData.patientName)}</p>
    ${billData.age ? `<p><strong>Age:</strong> ${escapeHtml(billData.age)}</p>` : ""}
    ${billData.sex ? `<p><strong>Sex:</strong> ${escapeHtml(billData.sex)}</p>` : ""}
    ${billData.phone ? `<p><strong>Phone:</strong> ${escapeHtml(billData.phone)}</p>` : ""}

    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th>Qty</th>
          <th>Amount</th>
        </tr>
      </thead>
      <tbody>${items}</tbody>
    </table>

    <div class="total">Total: ₹${Number(billData.total).toFixed(2)}</div>
    ${billPrintFooterHtml()}
  `;
}

function isBill(value: Bill | BillPrintData): value is Bill {
  return "billNumber" in value;
}

export function handlePrintBill(
  currentBill: Bill | BillPrintData,
  autoPrint = true
): void {
  if (isBill(currentBill)) {
    const title = `${billTypeTitle(currentBill.type)} — ${currentBill.billNumber}`;
    printHtmlDocument(billToPrintHtml(currentBill), title, autoPrint);
    return;
  }

  printHtmlDocument(
    billDataToPrintHtml(currentBill),
    "Aadarshini Hospital Bill",
    autoPrint
  );
}

export function billToPrintData(bill: Bill): BillPrintData {
  return {
    patientName: bill.patientName,
    age: bill.patientDetails?.age,
    sex: bill.patientDetails?.sex,
    phone: bill.patientDetails?.contactNo,
    items: billPrintItems(bill),
    total: bill.total,
  };
}

export function prescriptionToPrintHtml(bill: Bill, notes?: string): string {
  const p = bill.patientDetails;
  const medicines = bill.items
    .filter((i) => i.name.trim())
    .map((i, idx) => {
      const timing = mealTimingLabel(i.mealTiming);
      return `<tr><td>${idx + 1}</td><td>${i.name}</td><td>${i.quantity}</td><td>${timing || "—"}</td></tr>`;
    })
    .join("");

  return `
    <div class="header">
      <h1>${HOSPITAL_NAME}</h1>
      <p class="muted">Medical Prescription</p>
      <p class="muted">Date: ${bill.visitDateTime || bill.createdAt}</p>
    </div>
    <p><strong>Patient:</strong> ${bill.patientName} (${bill.patientId})</p>
    ${p ? `<p class="muted">Age/Sex: ${p.age} / ${p.sex}</p>` : ""}
    ${p?.diagnosis ? `<p><strong>Diagnosis:</strong> ${p.diagnosis}</p>` : ""}
    ${p?.symptoms?.length ? `<p class="muted">Symptoms: ${p.symptoms.join(", ")}</p>` : ""}
    <h2>℞ Prescription</h2>
    <table>
      <thead><tr><th>#</th><th>Medicine</th><th>Qty</th><th>Before / After Food</th></tr></thead>
      <tbody>${medicines || "<tr><td colspan='4'>—</td></tr>"}</tbody>
    </table>
    ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ""}
    ${bill.prescriptionNotes ? `<p><strong>Advice:</strong> ${bill.prescriptionNotes}</p>` : ""}
    <div class="sign">
      <p>${bill.doctorName || DEFAULT_DOCTOR.name}</p>
      <p class="muted">${bill.doctorSpecialization || DEFAULT_DOCTOR.specialization}</p>
      <p class="muted">${bill.doctorQualification || DEFAULT_DOCTOR.qualification}</p>
    </div>
  `;
}

export function stockToPrintHtml(item: PharmacyItem): string {
  const total = item.unitPrice * item.quantity;
  const gstAmt = (total * item.gst) / 100;
  return `
    <div class="header">
      <h1>${HOSPITAL_NAME}</h1>
      <p class="muted">Stock Purchase Bill / Receipt</p>
      <p class="muted">Entry ID: ${item.id}</p>
    </div>
    <table>
      <tbody>
        <tr><th>Dealer / Pharmacy</th><td>${item.supplierName || "—"}</td></tr>
        <tr><th>Drug Name</th><td>${item.name}</td></tr>
        <tr><th>Category</th><td>${item.category}</td></tr>
        <tr><th>Batch No</th><td>${item.batchNo}</td></tr>
        <tr><th>Quantity</th><td>${item.quantity}</td></tr>
        <tr><th>Free Drugs</th><td>${item.freeQuantity || 0}</td></tr>
        <tr><th>Mfg Date</th><td>${item.mfgDate || "—"}</td></tr>
        <tr><th>Expiry</th><td>${item.expiryDate}</td></tr>
        <tr><th>Unit Price</th><td>₹${item.unitPrice}</td></tr>
        <tr><th>GST</th><td>${item.gst}%</td></tr>
        <tr><th>Subtotal</th><td>₹${total.toFixed(2)}</td></tr>
        <tr><th>Total with GST</th><td><strong>₹${(total + gstAmt).toFixed(2)}</strong></td></tr>
      </tbody>
    </table>
    <p class="muted">Stock entry for pharmacy inventory — ${HOSPITAL_NAME}</p>
  `;
}

export function printHtmlDocument(
  bodyHtml: string,
  title: string,
  autoPrint = true
): void {
  const printWindow = window.open("", "_blank", "noopener,noreferrer");

  if (!printWindow) {
    alert("Please allow popups to print.");
    return;
  }

  const html = `
  <!DOCTYPE html>
  <html>
  <head>
  <title>Test</title>
  </head>
  <body>
  <h1>Hello Aadarshini Hospital</h1>
  <p>Print test working</p>
  </body>
  </html>
  ` ;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();

  if (autoPrint) {
    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
    };
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 500);
  }
}

export function printBill(bill: Bill, autoPrint = true): void {
  handlePrintBill(bill, autoPrint);
}

export function printPrescription(bill: Bill, autoPrint = true): void {
  printHtmlDocument(
    prescriptionToPrintHtml(bill, bill.prescriptionNotes),
    `Prescription — ${bill.patientId}`,
    autoPrint
  );
}

export function printStockBill(item: PharmacyItem, autoPrint = true): void {
  printHtmlDocument(
    stockToPrintHtml(item),
    `Stock Bill — ${item.name}`,
    autoPrint
  );
}

function addPdfHeader(doc: jsPDF, title: string, subtitle?: string) {
  doc.setFontSize(18);
  doc.setTextColor(15, 118, 110);
  doc.text(HOSPITAL_NAME, 14, 18);
  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139);
  doc.text(title, 14, 26);
  if (subtitle) doc.text(subtitle, 14, 32);
  doc.setTextColor(30, 41, 59);
}

export function downloadBillPdf(bill: Bill): void {
  const doc = new jsPDF();
  const title = billTypeTitle(bill.type);
  addPdfHeader(
    doc,
    title,
    `${bill.billNumber} · ${bill.visitDateTime || bill.createdAt}`
  );

  let y = 40;
  doc.setFontSize(10);
  doc.text(`Patient: ${bill.patientName} (${bill.patientId})`, 14, y);
  y += 6;
  const p = bill.patientDetails;
  if (p) {
    doc.text(`Age/Sex: ${p.age} / ${p.sex} · Contact: ${p.contactNo}`, 14, y);
    y += 6;
    if (p.diagnosis) {
      doc.text(`Diagnosis: ${p.diagnosis}`, 14, y);
      y += 6;
    }
  }

  autoTable(doc, {
    startY: y + 4,
    head: [["Item / Drug", "Qty", "Amount", "GST %"]],
    body: bill.items
      .filter((i) => i.name.trim())
      .map((i) => [
        `${i.name}${itemMealSuffix(i)}`,
        String(i.quantity),
        `₹${(i.price * i.quantity).toFixed(2)}`,
        `${i.gst}%`,
      ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [30, 64, 175] },
  });

  const finalY = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 40;
  doc.setFontSize(11);
  doc.text(`Subtotal: ₹${bill.subtotal}  GST: ₹${bill.gstAmount}`, 14, finalY + 10);
  doc.setFontSize(13);
  doc.text(`Total: ₹${bill.total}`, 14, finalY + 18);
  doc.setFontSize(9);
  doc.text(`UPI: ${HOSPITAL_UPI_ID}`, 14, finalY + 26);
  doc.text(`${bill.doctorName || DEFAULT_DOCTOR.name}`, 14, finalY + 36);

  doc.save(`${bill.type}-Bill-${bill.billNumber}.pdf`);
}

export function downloadPrescriptionPdf(bill: Bill): void {
  const doc = new jsPDF();
  addPdfHeader(
    doc,
    "Medical Prescription",
    bill.visitDateTime || bill.createdAt
  );

  let y = 40;
  doc.setFontSize(10);
  doc.text(`Patient: ${bill.patientName} (${bill.patientId})`, 14, y);
  y += 6;
  const p = bill.patientDetails;
  if (p?.diagnosis) {
    doc.text(`Diagnosis: ${p.diagnosis}`, 14, y);
    y += 6;
  }

  autoTable(doc, {
    startY: y + 4,
    head: [["#", "Medicine", "Qty", "Before / After Food"]],
    body: bill.items
      .filter((i) => i.name.trim())
      .map((i, idx) => [
        String(idx + 1),
        i.name,
        String(i.quantity),
        mealTimingLabel(i.mealTiming) || "—",
      ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [109, 40, 217] },
  });

  const finalY = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 40;
  if (bill.prescriptionNotes) {
    doc.text(`Advice: ${bill.prescriptionNotes}`, 14, finalY + 10);
  }
  doc.text(`${bill.doctorName || DEFAULT_DOCTOR.name}`, 14, finalY + 20);
  doc.text(
    bill.doctorSpecialization || DEFAULT_DOCTOR.specialization,
    14,
    finalY + 26
  );

  doc.save(`Prescription-${bill.patientId}-${bill.billNumber}.pdf`);
}

export function downloadStockPdf(item: PharmacyItem): void {
  const doc = new jsPDF();
  const total = item.unitPrice * item.quantity;
  const gstAmt = (total * item.gst) / 100;

  addPdfHeader(doc, "Stock Purchase Bill", item.id);

  autoTable(doc, {
    startY: 40,
    body: [
      ["Dealer / Pharmacy", item.supplierName || "—"],
      ["Drug Name", item.name],
      ["Category", item.category],
      ["Batch No", item.batchNo],
      ["Quantity", String(item.quantity)],
      ["Free Drugs", String(item.freeQuantity || 0)],
      ["Mfg Date", item.mfgDate || "—"],
      ["Expiry", item.expiryDate],
      ["Unit Price", `₹${item.unitPrice}`],
      ["GST", `${item.gst}%`],
      ["Total", `₹${(total + gstAmt).toFixed(2)}`],
    ],
    styles: { fontSize: 10 },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 80 } },
  });

  doc.save(`Stock-Bill-${item.name.replace(/\s+/g, "-")}.pdf`);
}
