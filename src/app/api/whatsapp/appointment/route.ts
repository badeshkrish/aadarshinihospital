import { NextResponse } from "next/server";
import {
  buildWhatsAppAutomationLinks,
  buildAppointmentRequestMessage,
  getWhatsAppUrl,
  type WhatsAppAppointmentInput,
} from "@/lib/whatsapp";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data: WhatsAppAppointmentInput = {
      patientName: body.patientName || "",
      phone: body.phone || "",
      age: body.age,
      symptoms: body.symptoms,
      email: body.email,
      departmentName: body.departmentName,
      doctorName: body.doctorName,
      date: body.date,
      time: body.time,
      appointmentId: body.appointmentId,
    };

    if (!data.patientName || !data.phone) {
      return NextResponse.json(
        { error: "Patient name and phone are required" },
        { status: 400 }
      );
    }

    const links = buildWhatsAppAutomationLinks(data, data.phone);

    return NextResponse.json({
      success: true,
      automation: {
        ...links,
        simpleRequestUrl: getWhatsAppUrl(buildAppointmentRequestMessage(data)),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate WhatsApp automation" },
      { status: 500 }
    );
  }
}
