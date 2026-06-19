import type { LabReport } from "@/types";

export function buildLabReportHtml(
  report: LabReport,
  patientName?: string
): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${report.testName} - Lab Report</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; color: #1e293b; }
    .header { text-align: center; border-bottom: 3px solid #0d9488; padding-bottom: 16px; margin-bottom: 24px; }
    .header h1 { color: #0d9488; margin: 0; }
    .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 24px; }
    .meta div { background: #f8fafc; padding: 12px; border-radius: 8px; }
    .result { background: #ecfdf5; border: 1px solid #6ee7b7; padding: 20px; border-radius: 8px; }
    .footer { margin-top: 32px; text-align: center; color: #64748b; font-size: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Aadarshini Hospital</h1>
    <p>Laboratory Report</p>
  </div>
  <div class="meta">
    <div><strong>Patient:</strong> ${patientName || report.patientId}</div>
    <div><strong>Report ID:</strong> ${report.id}</div>
    <div><strong>Test:</strong> ${report.testName}</div>
    <div><strong>Date:</strong> ${report.date}</div>
    <div><strong>Status:</strong> ${report.status}</div>
    <div><strong>Patient ID:</strong> ${report.patientId}</div>
  </div>
  <h2>Results</h2>
  <div class="result">${report.result}</div>
  <div class="footer">
    <p>Aadarshini Hospital · Marandahalli, Tamil Nadu · 7010096929</p>
    <p>This is a computer-generated report for patient download.</p>
  </div>
</body>
</html>`;
}

export function getLabReportFilename(report: LabReport): string {
  const safeName = report.testName.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  return `aadarshini-lab-${safeName}-${report.date}.html`;
}
