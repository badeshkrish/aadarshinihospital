import mongoose, { Schema, type Model } from "mongoose";
import type { Appointment } from "@/types";

export interface AppointmentDocument extends Omit<Appointment, "id"> {
  appointmentId: string;
}

const AppointmentSchema = new Schema<AppointmentDocument>(
  {
    appointmentId: { type: String, required: true, unique: true },
    patientId: { type: String, required: true },
    patientName: { type: String, required: true },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    age: { type: String, default: "" },
    symptoms: { type: String, default: "" },
    source: { type: String, default: "Online Booking" },
    departmentId: { type: String, required: true },
    departmentName: { type: String, required: true },
    doctorId: { type: String, default: "" },
    doctorName: { type: String, default: "" },
    date: { type: String, required: true },
    time: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending",
    },
    createdAt: { type: String, required: true },
  },
  { collection: "appointments" }
);

export function getAppointmentModel(): Model<AppointmentDocument> {
  return (
    (mongoose.models.Appointment as Model<AppointmentDocument>) ||
    mongoose.model<AppointmentDocument>("Appointment", AppointmentSchema)
  );
}

export function docToAppointment(doc: AppointmentDocument): Appointment {
  return {
    id: doc.appointmentId,
    patientId: doc.patientId,
    patientName: doc.patientName,
    phone: doc.phone,
    email: doc.email,
    age: doc.age,
    symptoms: doc.symptoms,
    source: doc.source,
    departmentId: doc.departmentId,
    departmentName: doc.departmentName,
    doctorId: doc.doctorId,
    doctorName: doc.doctorName,
    date: doc.date,
    time: doc.time,
    status: doc.status,
    createdAt: doc.createdAt,
  };
}
