import type { Appointment } from "@/types";
import { sendHospitalBookingEmail } from "./email";
import { sendHospitalBookingSms } from "./sms";

export interface AppointmentNotifications {
  email: { sent: boolean; reason?: string };
  sms: { sent: boolean; reason?: string };
}

export async function sendAppointmentNotifications(
  appointment: Appointment,
  contact: {
    email?: string;
    phone?: string;
    age?: string;
    symptoms?: string;
  }
): Promise<AppointmentNotifications> {
  const [email, sms] = await Promise.all([
    sendHospitalBookingEmail(appointment, contact),
    sendHospitalBookingSms(appointment, contact),
  ]);

  return { email, sms };
}
