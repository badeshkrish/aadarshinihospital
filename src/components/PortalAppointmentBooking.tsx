"use client";

import { useState, useEffect } from "react";
import { Calendar, X, Send, CheckCircle } from "lucide-react";
import type { Patient, Department } from "@/types";
import { openHospitalWhatsApp, calculateAgeFromDob } from "@/lib/whatsapp";
import { getDefaultDoctorAssignment } from "@/lib/default-doctor";

interface PortalAppointmentBookingProps {
  patient: Patient;
  onClose: () => void;
  onBooked: () => void;
}

const TIME_SLOTS = [
  "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM", "5:00 PM",
];

export default function PortalAppointmentBooking({
  patient,
  onClose,
  onBooked,
}: PortalAppointmentBookingProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [defaultDoctor, setDefaultDoctor] = useState({
    doctorId: "doc-6",
    doctorName: "Dr. K. Badeshwarappa",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [appointmentId, setAppointmentId] = useState("");
  const [form, setForm] = useState({
    departmentId: "",
    date: "",
    time: "",
    symptoms: "",
  });

  useEffect(() => {
    fetch("/api/content")
      .then((r) => r.json())
      .then((data) => {
        setDepartments(data.departments || []);
        setDefaultDoctor(getDefaultDoctorAssignment(data.doctors || []));
      });
  }, []);

  const handleBook = async () => {
    if (!form.departmentId || !form.date || !form.time) {
      alert("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      const dept = departments.find((d) => d.id === form.departmentId);
      const age = calculateAgeFromDob(patient.dateOfBirth) || "N/A";

      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: patient.patientId,
          patientName: patient.name,
          phone: patient.phone,
          email: patient.email,
          age,
          symptoms: form.symptoms,
          departmentId: form.departmentId,
          departmentName: dept?.name || "",
          doctorId: defaultDoctor.doctorId,
          doctorName: defaultDoctor.doctorName,
          date: form.date,
          time: form.time,
          source: "Patient Portal",
        }),
      });

      if (!res.ok) throw new Error("Failed");

      const apt = await res.json();
      setAppointmentId(apt.id);

      if (apt.whatsapp?.hospitalUrl) {
        openHospitalWhatsApp(apt.whatsapp.hospitalUrl);
      }

      setSuccess(true);
      onBooked();
    } catch {
      alert("Booking failed. Please try again.");
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="card max-w-md w-full text-center py-8">
          <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">Appointment Booked!</h3>
          <p className="text-muted text-sm mb-4">
            Reference <strong>{appointmentId}</strong> — sent to hospital
            WhatsApp directly.
          </p>
          <button type="button" onClick={onClose} className="btn-primary">
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="card max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Book Appointment
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-primary-light rounded-lg p-3 mb-4 text-sm">
          <p><strong>{patient.name}</strong> · {patient.phone}</p>
          <p className="text-muted text-xs mt-1">
            Age: {calculateAgeFromDob(patient.dateOfBirth) || "N/A"} · Sent directly to hospital WhatsApp
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="label">Department *</label>
            <select
              className="input-field"
              value={form.departmentId}
              onChange={(e) =>
                setForm({ ...form, departmentId: e.target.value })
              }
            >
              <option value="">Select Department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="bg-primary-light rounded-lg p-4 text-sm">
            <p className="font-semibold text-primary mb-1">Consulting Doctor</p>
            <p>{defaultDoctor.doctorName}</p>
            <p className="text-muted text-xs mt-1">
              All department appointments are scheduled with Dr. K. Badeshwarappa.
            </p>
          </div>
          <div>
            <label className="label">Date *</label>
            <input
              type="date"
              className="input-field"
              min={new Date().toISOString().split("T")[0]}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Time Slot *</label>
            <div className="grid grid-cols-3 gap-2">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={`py-2 px-2 rounded-lg text-xs border transition-colors ${
                    form.time === slot
                      ? "bg-primary text-white border-primary"
                      : "border-border hover:border-primary"
                  }`}
                  onClick={() => setForm({ ...form, time: slot })}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Symptoms / Health Concern</label>
            <textarea
              className="input-field min-h-20"
              placeholder="Describe your symptoms or reason for visit"
              value={form.symptoms}
              onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleBook}
          disabled={loading}
          className="w-full mt-6 inline-flex items-center justify-center gap-2 bg-[#25d366] hover:bg-[#1da851] text-white px-6 py-3 rounded-lg font-semibold disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          {loading ? "Booking..." : "Book & Send to WhatsApp"}
        </button>
      </div>
    </div>
  );
}
