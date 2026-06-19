"use client";

import { useState } from "react";
import { MessageCircle, Send, ChevronRight, ChevronLeft, CheckCircle } from "lucide-react";
import type { HospitalContent } from "@/types";
import { openHospitalWhatsApp } from "@/lib/whatsapp";
import { getDefaultDoctorAssignment } from "@/lib/default-doctor";

interface WhatsAppAppointmentAutomationProps {
  content: HospitalContent;
}

const TIME_SLOTS = [
  "9:00 AM",
  "9:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
];

export default function WhatsAppAppointmentAutomation({
  content,
}: WhatsAppAppointmentAutomationProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [appointmentId, setAppointmentId] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    age: "",
    departmentId: "",
    date: "",
    time: "",
    symptoms: "",
  });
  const [lastMessage, setLastMessage] = useState("");

  const department = content.departments.find((d) => d.id === form.departmentId);
  const defaultDoctor = getDefaultDoctorAssignment(content.doctors);

  const submitAndSendWhatsApp = async () => {
    setLoading(true);
    try {
      const aptRes = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: "GUEST",
          patientName: form.name,
          phone: form.phone,
          age: form.age || "N/A",
          symptoms: form.symptoms,
          departmentId: form.departmentId,
          departmentName: department?.name || "",
          doctorId: defaultDoctor.doctorId,
          doctorName: defaultDoctor.doctorName,
          date: form.date,
          time: form.time,
          source: "WhatsApp Booking",
        }),
      });

      if (!aptRes.ok) throw new Error("Booking failed");

      const apt = await aptRes.json();
      setAppointmentId(apt.id);

      if (apt.whatsapp?.hospitalUrl) {
        setLastMessage(apt.whatsapp.hospitalMessage);
        openHospitalWhatsApp(apt.whatsapp.hospitalUrl);
      }

      setSuccess(true);
    } catch {
      alert("Something went wrong. Please try again.");
    }
    setLoading(false);
  };

  const handleNext = async () => {
    if (step === 1 && (!form.name || !form.phone || !form.age)) {
      alert("Please enter your name, phone number, and age");
      return;
    }
    if (step === 2 && !form.departmentId) {
      alert("Please select a department");
      return;
    }
    if (step === 3) {
      if (!form.date || !form.time) {
        alert("Please select date and time");
        return;
      }
      await submitAndSendWhatsApp();
      return;
    }
    setStep((s) => s + 1);
  };

  if (success) {
    return (
      <div className="card border-2 border-[#25d366]/30 text-center py-10">
        <CheckCircle className="w-14 h-14 text-[#25d366] mx-auto mb-4" />
        <h3 className="text-xl font-bold text-green-600 mb-2">Sent to WhatsApp!</h3>
        <p className="text-muted text-sm mb-4">
          Reference <strong>{appointmentId}</strong> — details sent directly to
          Aadarshini Hospital on WhatsApp.
        </p>
        {lastMessage && (
          <div className="text-left p-3 bg-slate-50 rounded-lg text-xs text-muted whitespace-pre-line border border-border mb-4">
            {lastMessage}
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            setSuccess(false);
            setStep(1);
            setForm({
              name: "",
              phone: "",
              age: "",
              departmentId: "",
              date: "",
              time: "",
              symptoms: "",
            });
          }}
          className="btn-primary"
        >
          Book Another
        </button>
      </div>
    );
  }

  return (
    <div className="card border-2 border-[#25d366]/30 bg-gradient-to-br from-[#25d366]/5 to-white">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-full bg-[#25d366] text-white flex items-center justify-center">
          <MessageCircle className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-foreground">
            WhatsApp Appointment Automation
          </h3>
          <p className="text-sm text-muted">
            Saves booking &amp; sends details directly to hospital WhatsApp
          </p>
        </div>
      </div>

      <div className="flex gap-2 my-6">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              step >= s ? "bg-[#25d366]" : "bg-slate-200"
            }`}
          />
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <p className="text-sm text-muted">Step 1 — Your contact details</p>
          <div>
            <label className="label">Full Name *</label>
            <input
              className="input-field"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Enter your name"
            />
          </div>
          <div>
            <label className="label">WhatsApp Phone Number *</label>
            <input
              className="input-field"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="10-digit mobile number"
            />
          </div>
          <div>
            <label className="label">Age *</label>
            <input
              className="input-field"
              type="number"
              min={0}
              max={120}
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              placeholder="Patient age"
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <p className="text-sm text-muted">Step 2 — Select department</p>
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
              {content.departments.map((d) => (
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
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <p className="text-sm text-muted">
            Step 3 — Preferred date &amp; time (auto-sent via WhatsApp)
          </p>
          <div>
            <label className="label">Preferred Date *</label>
            <input
              type="date"
              className="input-field"
              min={new Date().toISOString().split("T")[0]}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Preferred Time *</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={`py-2 px-3 rounded-lg text-sm border transition-colors ${
                    form.time === slot
                      ? "bg-[#25d366] text-white border-[#25d366]"
                      : "border-border hover:border-[#25d366]"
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
      )}

      <div className="flex gap-3 mt-6">
        {step > 1 && (
          <button
            type="button"
            className="btn-outline flex-1 justify-center"
            onClick={() => setStep((s) => s - 1)}
            disabled={loading}
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
        )}
        <button
          type="button"
          className="flex-1 justify-center inline-flex items-center gap-2 bg-[#25d366] hover:bg-[#1da851] text-white px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-60"
          onClick={handleNext}
          disabled={loading}
        >
          {loading ? (
            "Sending..."
          ) : step === 3 ? (
            <>
              <Send className="w-4 h-4" />
              Send to WhatsApp
            </>
          ) : (
            <>
              Next
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
