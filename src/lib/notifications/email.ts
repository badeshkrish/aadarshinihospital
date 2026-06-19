import type { Appointment } from "@/types";
import {
  HOSPITAL_NOTIFICATION_EMAIL,
} from "./config";

export interface EmailResult {
  sent: boolean;
  reason?: string;
}

export interface BookingContact {
  phone?: string;
  email?: string;
  age?: string;
  symptoms?: string;
}

function buildHospitalBookingEmailHtml(
  appointment: Appointment,
  contact: BookingContact
): string {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
      <div style="background:#0d9488;color:white;padding:20px;text-align:center;">
        <h1 style="margin:0;">Aadarshini Hospital</h1>
        <p style="margin:8px 0 0;">New Online Appointment Booking</p>
      </div>
      <div style="padding:24px;background:#f8fafc;">
        <p>A new appointment has been booked on the website.</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;">
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>Reference</strong></td><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${appointment.id}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>Patient</strong></td><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${appointment.patientName}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>Phone</strong></td><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${contact.phone || "N/A"}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>Email</strong></td><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${contact.email || "N/A"}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>Age</strong></td><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${contact.age || "N/A"}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>Doctor</strong></td><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${appointment.doctorName}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>Department</strong></td><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${appointment.departmentName}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>Date</strong></td><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${appointment.date}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>Time</strong></td><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${appointment.time}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>Symptoms</strong></td><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${contact.symptoms || "Not specified"}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>Source</strong></td><td style="padding:8px;border-bottom:1px solid #e2e8f0;">${appointment.source || "Online Booking"}</td></tr>
          <tr><td style="padding:8px;"><strong>Status</strong></td><td style="padding:8px;">${appointment.status}</td></tr>
        </table>
        <p style="color:#64748b;font-size:12px;">Please confirm this appointment with the patient.</p>
      </div>
    </div>
  `;
}

export async function sendHospitalBookingEmail(
  appointment: Appointment,
  contact: BookingContact
): Promise<EmailResult> {
  const toEmail = HOSPITAL_NOTIFICATION_EMAIL;
  const apiKey = process.env.RESEND_API_KEY;
  const from =
    process.env.EMAIL_FROM || "Aadarshini Hospital <appointments@aadarshinihospital.com>";

  if (!apiKey) {
    console.log(
      `[Email] Not configured. Would notify hospital at ${toEmail} for appointment ${appointment.id}`
    );
    return { sent: false, reason: "not_configured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [toEmail],
        subject: `New Appointment - ${appointment.patientName} | ${appointment.id}`,
        html: buildHospitalBookingEmailHtml(appointment, contact),
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("[Email] Hospital notification failed:", err);
      return { sent: false, reason: "send_failed" };
    }

    return { sent: true };
  } catch (error) {
    console.error("[Email] Error:", error);
    return { sent: false, reason: "error" };
  }
}
