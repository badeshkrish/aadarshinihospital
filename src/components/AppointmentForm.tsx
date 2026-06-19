"use client";

import { useState, useEffect } from "react";
import { Calendar, CheckCircle, UserPlus, MessageCircle, Send } from "lucide-react";
import type { HospitalContent } from "@/types";
import { openHospitalWhatsApp, calculateAgeFromDob } from "@/lib/whatsapp";
import { getDefaultDoctorAssignment } from "@/lib/default-doctor";

interface WhatsAppAutomation {
  hospitalUrl: string;
  hospitalMessage: string;
}

interface AppointmentFormProps {
  content: HospitalContent;
}

export default function AppointmentForm({ content }: AppointmentFormProps) {
  const defaultDoctor = getDefaultDoctorAssignment(content.doctors);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    age: "",
    dateOfBirth: "",
    gender: "Male",
    address: "",
    departmentId: "",
    doctorId: defaultDoctor.doctorId,
    date: "",
    time: "",
    symptoms: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [appointmentId, setAppointmentId] = useState("");
  const [whatsappAutomation, setWhatsappAutomation] =
    useState<WhatsAppAutomation | null>(null);
  const [notifications, setNotifications] = useState<{
    email: { sent: boolean };
    sms: { sent: boolean };
  } | null>(null);

  const timeSlots = [
    "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
    "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM", "5:00 PM",
  ];

  useEffect(() => {
    if (success && whatsappAutomation?.hospitalUrl) {
      const timer = setTimeout(() => {
        openHospitalWhatsApp(whatsappAutomation.hospitalUrl);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [success, whatsappAutomation]);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let patientId = "GUEST";

      const regRes = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          dateOfBirth: form.dateOfBirth,
          gender: form.gender,
          address: form.address,
          password: "temp123",
        }),
      });

      if (regRes.ok) {
        const patient = await regRes.json();
        patientId = patient.patientId;
      }

      const dept = content.departments.find((d) => d.id === form.departmentId);
      const age =
        form.age || calculateAgeFromDob(form.dateOfBirth) || "N/A";

      const aptRes = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId,
          patientName: form.name,
          phone: form.phone,
          email: form.email,
          age,
          symptoms: form.symptoms,
          departmentId: form.departmentId,
          departmentName: dept?.name || "",
          doctorId: defaultDoctor.doctorId,
          doctorName: defaultDoctor.doctorName,
          date: form.date,
          time: form.time,
          source: "Online Booking",
        }),
      });

      if (aptRes.ok) {
        const apt = await aptRes.json();
        setAppointmentId(apt.id);
        if (apt.whatsapp) {
          setWhatsappAutomation({
            hospitalUrl: apt.whatsapp.hospitalUrl,
            hospitalMessage: apt.whatsapp.hospitalMessage,
          });
        }
        if (apt.notifications) {
          setNotifications(apt.notifications);
        }
        setSuccess(true);
      }
    } catch {
      alert("Something went wrong. Please try again.");
    }
    setLoading(false);
  };

  if (success) {
    const openWhatsAppAutomation = () => {
      if (whatsappAutomation?.hospitalUrl) {
        window.open(
          whatsappAutomation.hospitalUrl,
          "_blank",
          "noopener,noreferrer"
        );
      }
    };

    return (
      <div className="card text-center py-12 max-w-lg mx-auto">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-green-600 mb-2">Appointment Booked!</h2>
        <p className="text-muted mb-4">
          Appointment saved! Opening WhatsApp to send details directly to our
          hospital team...
        </p>
        <div className="bg-slate-50 rounded-lg p-4 text-left text-sm space-y-2 mb-4">
          <p><strong>Reference:</strong> {appointmentId}</p>
          <p><strong>Doctor:</strong> {defaultDoctor.doctorName}</p>
          <p><strong>Date:</strong> {form.date}</p>
          <p><strong>Time:</strong> {form.time}</p>
        </div>

        {notifications && (
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-4 text-left text-sm space-y-2">
            <p className="font-semibold text-secondary">Hospital Notified</p>
            <p className={notifications.email.sent ? "text-green-700" : "text-muted"}>
              {notifications.email.sent
                ? "✓ Email sent to hospital (aadarshinihospital@gmail.com)"
                : "Email notification pending — configure RESEND_API_KEY"}
            </p>
            <p className={notifications.sms.sent ? "text-green-700" : "text-muted"}>
              {notifications.sms.sent
                ? "✓ SMS sent to hospital (7010096929)"
                : "SMS notification pending — configure Twilio"}
            </p>
          </div>
        )}

        {whatsappAutomation && (
          <div className="bg-[#25d366]/10 border border-[#25d366]/30 rounded-xl p-4 mb-4 text-left">
            <p className="text-sm font-semibold text-[#128c7e] mb-2 flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              WhatsApp Automation Ready
            </p>
            <p className="text-xs text-muted whitespace-pre-line mb-3">
              {whatsappAutomation.hospitalMessage}
            </p>
            <button
              type="button"
              onClick={openWhatsAppAutomation}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#25d366] hover:bg-[#1da851] text-white px-5 py-3 rounded-lg font-semibold transition-all"
            >
              <Send className="w-4 h-4" />
              Send to Hospital via WhatsApp
            </button>
          </div>
        )}

        <button
          onClick={() => {
            setSuccess(false);
            setStep(1);
            setWhatsappAutomation(null);
            setNotifications(null);
          }}
          className="btn-primary mt-2"
        >
          Book Another
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-center mb-8 gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= s ? "bg-primary text-white" : "bg-slate-200 text-muted"}`}>
              {s}
            </div>
            {s < 3 && <div className={`w-12 h-1 ${step > s ? "bg-primary" : "bg-slate-200"}`} />}
          </div>
        ))}
      </div>

      <div className="card">
        {step === 1 && (
          <div>
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-primary" /> Patient Registration
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label">Full Name *</label>
                <input className="input-field" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Email *</label>
                <input type="email" className="input-field" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="label">Phone *</label>
                <input className="input-field" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <label className="label">Age</label>
                <input
                  className="input-field"
                  type="number"
                  min={0}
                  max={120}
                  placeholder="Years"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Date of Birth</label>
                <input
                  type="date"
                  className="input-field"
                  value={form.dateOfBirth}
                  onChange={(e) => {
                    const dob = e.target.value;
                    setForm({
                      ...form,
                      dateOfBirth: dob,
                      age: form.age || calculateAgeFromDob(dob),
                    });
                  }}
                />
              </div>
              <div>
                <label className="label">Gender</label>
                <select className="input-field" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Address</label>
                <input className="input-field" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
            </div>
            <button
              className="btn-primary w-full mt-6 justify-center"
              onClick={() => form.name && form.email && form.phone ? setStep(2) : alert("Please fill required fields")}
            >
              Next: Select Department
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h3 className="text-xl font-bold mb-6">Select Department</h3>
            <div className="space-y-4">
              <div>
                <label className="label">Department *</label>
                <select className="input-field" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
                  <option value="">Select Department</option>
                  {content.departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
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
            <div className="flex gap-4 mt-6">
              <button className="btn-outline flex-1 justify-center" onClick={() => setStep(1)}>Back</button>
              <button
                className="btn-primary flex-1 justify-center"
                onClick={() => form.departmentId ? setStep(3) : alert("Please select a department")}
              >
                Next: Date & Time
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" /> Date & Time Booking
            </h3>
            <div className="space-y-4">
              <div>
                <label className="label">Appointment Date *</label>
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
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`py-2 px-3 rounded-lg text-sm border transition-colors ${form.time === slot ? "bg-primary text-white border-primary" : "border-border hover:border-primary"}`}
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
            <div className="flex gap-4 mt-6">
              <button className="btn-outline flex-1 justify-center" onClick={() => setStep(2)}>Back</button>
              <button
                className="btn-primary flex-1 justify-center"
                disabled={loading || !form.date || !form.time}
                onClick={handleSubmit}
              >
                {loading ? "Booking..." : "Confirm Appointment"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
