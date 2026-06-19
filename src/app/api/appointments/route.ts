import { NextResponse } from "next/server";
import {
  appointmentToWhatsAppInput,
  buildWhatsAppAutomationLinks,
} from "@/lib/whatsapp";
import {
  listAppointments,
  createAppointment,
  updateAppointmentStatus,
  deleteAppointment,
} from "@/lib/appointment-store";
import { getContent } from "@/lib/data";
import { getDefaultDoctorAssignment } from "@/lib/default-doctor";
import { sendAppointmentNotifications } from "@/lib/notifications";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const patientId = searchParams.get("patientId");
  const appointments = await listAppointments(patientId || undefined);
  return NextResponse.json(appointments);
}

export async function POST(request: Request) {
  const body = await request.json();
  const content = await getContent();
  const { doctorId, doctorName } = getDefaultDoctorAssignment(content.doctors);

  const newAppointment = await createAppointment({
    patientId: body.patientId || "GUEST",
    patientName: body.patientName,
    phone: body.phone,
    email: body.email,
    age: body.age,
    symptoms: body.symptoms,
    source: body.source || "Online Booking",
    departmentId: body.departmentId,
    departmentName: body.departmentName,
    doctorId,
    doctorName,
    date: body.date,
    time: body.time,
  });

  const whatsapp = buildWhatsAppAutomationLinks(
    appointmentToWhatsAppInput(newAppointment, {
      phone: body.phone,
      email: body.email,
      source: body.source || "Online Booking",
      age: body.age,
      symptoms: body.symptoms,
    }),
    body.phone
  );

  const notifications = await sendAppointmentNotifications(newAppointment, {
    email: body.email,
    phone: body.phone,
  });

  return NextResponse.json({
    ...newAppointment,
    whatsapp,
    notifications,
  });
}

export async function PATCH(request: Request) {
  const body = await request.json();
  const { id, status } = body;

  if (!id || !status) {
    return NextResponse.json(
      { error: "id and status are required" },
      { status: 400 }
    );
  }

  const updated = await updateAppointmentStatus(id, status);
  if (!updated) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
  }

  return NextResponse.json(updated);
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const deleted = await deleteAppointment(id);
  if (!deleted) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
