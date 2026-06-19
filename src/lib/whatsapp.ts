import type { Appointment } from "@/types";

export const WHATSAPP_HOSPITAL_NUMBER = "917010096929";
export const HOSPITAL_NAME = "Aadarshini Hospital";

export interface WhatsAppAppointmentInput {
  patientName: string;
  phone: string;
  age?: string;
  symptoms?: string;
  departmentName?: string;
  doctorName?: string;
  date?: string;
  time?: string;
  appointmentId?: string;
  email?: string;
  source?: string;
}

export function calculateAgeFromDob(dateOfBirth: string): string {
  if (!dateOfBirth) return "";
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return "";
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age > 0 ? String(age) : "";
}

export function openHospitalWhatsApp(url: string) {
  if (typeof window !== "undefined") {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

export function getWhatsAppUrl(
  message: string,
  phone: string = WHATSAPP_HOSPITAL_NUMBER
): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppBookingMessage(
  data: WhatsAppAppointmentInput
): string {
  const lines = [
    `🏥 Welcome to ${HOSPITAL_NAME}`,
    "Thank you for choosing Us",
    "I would like to book an appointment.",
    "",
    `👤 Patient Name: ${data.patientName}`,
    `🎂 Age: ${data.age || "N/A"}`,
    `📱 Mobile Number: ${data.phone}`,
    `🏥 Department: ${data.departmentName || "N/A"}`,
    `📅 Preferred Date: ${data.date || "N/A"}`,
  ];

  if (data.time) lines.push(`⏰ Preferred Time: ${data.time}`);
  if (data.doctorName) lines.push(`👨‍⚕️ Doctor: ${data.doctorName}`);
  lines.push(`🩺 Symptoms: ${data.symptoms || "Not specified"}`);

  if (data.appointmentId) lines.push(`📋 Reference: ${data.appointmentId}`);
  if (data.source) lines.push(`📱 Booked via: ${data.source}`);

  lines.push("", "Please confirm my appointment.", "", "Thank you.");

  return lines.join("\n");
}

export function buildAppointmentRequestMessage(
  data: WhatsAppAppointmentInput
): string {
  return buildWhatsAppBookingMessage(data);
}

export function buildHospitalNotificationMessage(
  data: WhatsAppAppointmentInput
): string {
  return buildWhatsAppBookingMessage(data);
}

export function buildPatientReminderMessage(
  data: WhatsAppAppointmentInput
): string {
  return buildWhatsAppBookingMessage({
    ...data,
    source: undefined,
  });
}

export function buildWhatsAppAutomationLinks(
  data: WhatsAppAppointmentInput,
  patientPhone?: string
) {
  const hospitalMessage = buildHospitalNotificationMessage(data);
  const patientMessage = buildPatientReminderMessage(data);

  const patientDigits = patientPhone?.replace(/\D/g, "");
  const patientWaNumber =
    patientDigits && patientDigits.length >= 10
      ? patientDigits.length === 10
        ? `91${patientDigits}`
        : patientDigits
      : null;

  return {
    hospitalMessage,
    patientMessage,
    hospitalUrl: getWhatsAppUrl(hospitalMessage),
    patientUrl: patientWaNumber
      ? getWhatsAppUrl(patientMessage, patientWaNumber)
      : null,
    requestUrl: getWhatsAppUrl(buildAppointmentRequestMessage(data)),
  };
}

export function appointmentToWhatsAppInput(
  appointment: Appointment,
  extras?: {
    phone?: string;
    email?: string;
    source?: string;
    age?: string;
    symptoms?: string;
  }
): WhatsAppAppointmentInput {
  return {
    appointmentId: appointment.id,
    patientName: appointment.patientName,
    phone: extras?.phone || "",
    email: extras?.email,
    age: extras?.age,
    symptoms: extras?.symptoms,
    departmentName: appointment.departmentName,
    doctorName: appointment.doctorName,
    date: appointment.date,
    time: appointment.time,
    source: extras?.source,
  };
}

export const WHATSAPP_APPOINTMENT_URL = getWhatsAppUrl(
  `🏥 Welcome to ${HOSPITAL_NAME}\nThank you for choosing Us\nI would like to book an appointment.`
);
