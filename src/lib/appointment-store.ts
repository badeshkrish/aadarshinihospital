import {
  getAppointments,
  saveAppointments,
  generateId,
} from "@/lib/data";
import { connectMongoDB, isMongoEnabled } from "@/lib/mongodb";
import {
  docToAppointment,
  getAppointmentModel,
} from "@/lib/models/Appointment";
import type { Appointment } from "@/types";

export type AppointmentInput = Omit<Appointment, "id" | "createdAt" | "status"> & {
  status?: Appointment["status"];
};

export async function getStorageMode(): Promise<"mongodb" | "json"> {
  if (!isMongoEnabled()) return "json";
  const conn = await connectMongoDB();
  return conn ? "mongodb" : "json";
}

export async function listAppointments(
  patientId?: string
): Promise<Appointment[]> {
  if (isMongoEnabled()) {
    const conn = await connectMongoDB();
    if (conn) {
      const Model = getAppointmentModel();
      const filter = patientId ? { patientId } : {};
      const docs = await Model.find(filter).sort({ createdAt: -1 }).lean();
      return docs.map((d) =>
        docToAppointment(d as Parameters<typeof docToAppointment>[0])
      );
    }
  }

  const all = await getAppointments();
  return patientId ? all.filter((a) => a.patientId === patientId) : all;
}

export async function createAppointment(
  input: AppointmentInput
): Promise<Appointment> {
  const appointment: Appointment = {
    id: generateId("apt"),
    patientId: input.patientId,
    patientName: input.patientName,
    phone: input.phone || "",
    email: input.email || "",
    age: input.age || "",
    symptoms: input.symptoms || "",
    source: input.source || "Online Booking",
    departmentId: input.departmentId,
    departmentName: input.departmentName,
    doctorId: input.doctorId || "",
    doctorName: input.doctorName || "",
    date: input.date,
    time: input.time,
    status: input.status || "pending",
    createdAt: new Date().toISOString().split("T")[0],
  };

  if (isMongoEnabled()) {
    await connectMongoDB();
    const Model = getAppointmentModel();
    await Model.create({
      appointmentId: appointment.id,
      patientId: appointment.patientId,
      patientName: appointment.patientName,
      phone: appointment.phone,
      email: appointment.email,
      age: appointment.age,
      symptoms: appointment.symptoms,
      source: appointment.source,
      departmentId: appointment.departmentId,
      departmentName: appointment.departmentName,
      doctorId: appointment.doctorId,
      doctorName: appointment.doctorName,
      date: appointment.date,
      time: appointment.time,
      status: appointment.status,
      createdAt: appointment.createdAt,
    });
    return appointment;
  }

  const appointments = await getAppointments();
  appointments.push(appointment);
  await saveAppointments(appointments);
  return appointment;
}

export async function updateAppointmentStatus(
  id: string,
  status: Appointment["status"]
): Promise<Appointment | null> {
  if (isMongoEnabled()) {
    await connectMongoDB();
    const Model = getAppointmentModel();
    const doc = await Model.findOneAndUpdate(
      { appointmentId: id },
      { status },
      { new: true }
    ).lean();
    if (!doc) return null;
    return docToAppointment(doc as Parameters<typeof docToAppointment>[0]);
  }

  const appointments = await getAppointments();
  const index = appointments.findIndex((a) => a.id === id);
  if (index === -1) return null;
  appointments[index] = { ...appointments[index], status };
  await saveAppointments(appointments);
  return appointments[index];
}

export async function deleteAppointment(id: string): Promise<boolean> {
  if (isMongoEnabled()) {
    await connectMongoDB();
    const Model = getAppointmentModel();
    const result = await Model.deleteOne({ appointmentId: id });
    return result.deletedCount > 0;
  }

  const appointments = await getAppointments();
  const filtered = appointments.filter((a) => a.id !== id);
  if (filtered.length === appointments.length) return false;
  await saveAppointments(filtered);
  return true;
}
