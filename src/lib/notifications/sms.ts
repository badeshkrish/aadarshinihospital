import type { Appointment } from "@/types";
import {
  HOSPITAL_NOTIFICATION_PHONE,
} from "./config";
import type { BookingContact } from "./email";

export interface SmsResult {
  sent: boolean;
  reason?: string;
}

function buildHospitalBookingSms(
  appointment: Appointment,
  contact: BookingContact
): string {
  return [
    "Aadarshini Hospital - New Booking",
    `Ref: ${appointment.id}`,
    `Patient: ${appointment.patientName}`,
    `Phone: ${contact.phone || "N/A"}`,
    `Dept: ${appointment.departmentName}`,
    `Dr: ${appointment.doctorName}`,
    `Date: ${appointment.date} ${appointment.time}`,
    contact.symptoms ? `Symptoms: ${contact.symptoms}` : "",
    "Please confirm appointment.",
  ]
    .filter(Boolean)
    .join("\n");
}

function formatPhoneE164(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  if (digits.length >= 10) return `+${digits}`;
  return null;
}

export async function sendHospitalBookingSms(
  appointment: Appointment,
  contact: BookingContact
): Promise<SmsResult> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;
  const toNumber = formatPhoneE164(HOSPITAL_NOTIFICATION_PHONE);

  if (!toNumber) {
    return { sent: false, reason: "invalid_phone" };
  }

  if (!accountSid || !authToken || !fromNumber) {
    console.log(
      `[SMS] Not configured. Would notify hospital at ${toNumber} for appointment ${appointment.id}`
    );
    return { sent: false, reason: "not_configured" };
  }

  try {
    const body = new URLSearchParams({
      To: toNumber,
      From: fromNumber,
      Body: buildHospitalBookingSms(appointment, contact),
    });

    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
      }
    );

    if (!res.ok) {
      const err = await res.text();
      console.error("[SMS] Hospital notification failed:", err);
      return { sent: false, reason: "send_failed" };
    }

    return { sent: true };
  } catch (error) {
    console.error("[SMS] Error:", error);
    return { sent: false, reason: "error" };
  }
}
