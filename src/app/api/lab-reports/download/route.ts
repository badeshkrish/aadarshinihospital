import { NextResponse } from "next/server";
import { getLabReports, getPatients } from "@/lib/data";
import {
  buildLabReportHtml,
  getLabReportFilename,
} from "@/lib/lab-report-download";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const reportId = searchParams.get("id");
  const patientId = searchParams.get("patientId");

  if (!reportId || !patientId) {
    return NextResponse.json(
      { error: "id and patientId are required" },
      { status: 400 }
    );
  }

  const reports = await getLabReports();
  const report = reports.find(
    (r) => r.id === reportId && r.patientId === patientId
  );

  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  const patients = await getPatients();
  const patient = patients.find((p) => p.patientId === patientId);
  const html = buildLabReportHtml(report, patient?.name);
  const filename = getLabReportFilename(report);

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
