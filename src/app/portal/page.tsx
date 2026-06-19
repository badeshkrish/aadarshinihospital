"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  LogIn, LogOut, FileText, FlaskConical, Pill, Calendar,
  User, ClipboardList, Download,
} from "lucide-react";
import HospitalLogo from "@/components/HospitalLogo";
import PortalAppointmentBooking from "@/components/PortalAppointmentBooking";
import PageLoader from "@/components/PageLoader";
import type { Patient, Appointment, LabReport, Prescription } from "@/types";

export default function PatientPortal() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loginForm, setLoginForm] = useState({ patientId: "", password: "" });
  const [activeTab, setActiveTab] = useState("appointments");
  const [showBooking, setShowBooking] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [labReports, setLabReports] = useState<LabReport[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem("patient");
    if (saved) {
      const p = JSON.parse(saved);
      setPatient(p);
      setLoggedIn(true);
      loadPatientData(p.patientId);
    }
  }, []);

  const loadPatientData = async (patientId: string) => {
    setLoading(true);
    try {
      const [aptRes, labRes, rxRes] = await Promise.all([
        fetch(`/api/appointments?patientId=${patientId}`),
        fetch(`/api/lab-reports?patientId=${patientId}`),
        fetch(`/api/prescriptions?patientId=${patientId}`),
      ]);
      setAppointments(await aptRes.json());
      setLabReports(await labRes.json());
      setPrescriptions(await rxRes.json());
    } finally {
      setLoading(false);
    }
  };

  const downloadLabReport = async (report: LabReport) => {
    if (!patient) return;
    setDownloadingId(report.id);
    try {
      const res = await fetch(
        `/api/lab-reports/download?id=${report.id}&patientId=${patient.patientId}`
      );
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `aadarshini-lab-${report.testName.replace(/\s+/g, "-").toLowerCase()}.html`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      alert("Could not download report. Please try again.");
    }
    setDownloadingId(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/patients/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(loginForm),
    });
    if (res.ok) {
      const data = await res.json();
      setPatient(data);
      setLoggedIn(true);
      sessionStorage.setItem("patient", JSON.stringify(data));
      loadPatientData(data.patientId);
    } else {
      setError("Invalid Patient ID or Password");
    }
  };

  const handleLogout = () => {
    setLoggedIn(false);
    setPatient(null);
    sessionStorage.removeItem("patient");
  };

  const tabs = [
    { id: "appointments", label: "Appointments", icon: Calendar },
    { id: "lab-reports", label: "Lab Reports", icon: FlaskConical },
    { id: "prescriptions", label: "Prescriptions", icon: Pill },
    { id: "history", label: "Medical History", icon: ClipboardList },
  ];

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-light to-white flex items-center justify-center p-4 safe-area-pt safe-area-pb">
        <div className="card max-w-md w-full">
          <div className="text-center mb-8">
            <HospitalLogo size={80} className="mx-auto mb-4" />
            <h1 className="text-2xl font-bold">Patient Portal</h1>
            <p className="text-muted">Login to access your medical records</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="label">Patient ID / Email</label>
              <input className="input-field" required value={loginForm.patientId} onChange={(e) => setLoginForm({ ...loginForm, patientId: e.target.value })} placeholder="AH001 or email" />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" className="input-field" required value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} />
            </div>
            {error && <p className="text-accent text-sm">{error}</p>}
            <button type="submit" className="btn-primary w-full justify-center">
              <LogIn className="w-4 h-4" /> Login
            </button>
          </form>
          <p className="text-center text-sm text-muted mt-6">
            Demo: Patient ID <strong>AH001</strong> / Password <strong>demo123</strong>
          </p>
          <p className="text-center mt-4">
            <Link href="/" className="text-primary text-sm hover:underline">← Back to Website</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-shell bg-slate-50">
      <header className="portal-header safe-area-pt">
        <div className="site-container py-3 sm:py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <HospitalLogo size={40} className="shrink-0" />
            <div className="min-w-0">
              <h1 className="font-bold text-base sm:text-lg">Patient Portal</h1>
              <p className="text-xs sm:text-sm text-muted truncate">{patient?.name} ({patient?.patientId})</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link href="/" className="text-sm text-primary hover:underline hidden sm:inline touch-manipulation">Website</Link>
            <button onClick={handleLogout} className="btn-outline text-sm py-2 min-h-11 touch-manipulation">
              <LogOut className="w-4 h-4" /> <span className="sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="site-container py-6 sm:py-8 flex-1 safe-area-pb">
        {loading ? (
          <PageLoader />
        ) : (
        <>
        <div className="portal-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`portal-tab touch-manipulation ${activeTab === tab.id ? "bg-primary text-white" : "bg-white text-foreground hover:bg-primary-light border border-border"}`}
            >
              <tab.icon className="w-4 h-4 shrink-0" /> {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "appointments" && (
          <div>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
              <h2 className="text-lg sm:text-xl font-bold">Appointment Tracking</h2>
              <button
                type="button"
                onClick={() => setShowBooking(true)}
                className="btn-primary text-sm py-2 w-full sm:w-auto min-h-11 touch-manipulation"
              >
                Book New
              </button>
            </div>
            {appointments.length === 0 ? (
              <div className="card text-center py-12 text-muted">No appointments found</div>
            ) : (
              <div className="space-y-4">
                {appointments.map((apt) => (
                  <div key={apt.id} className="card flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="font-bold">{apt.doctorName}</h3>
                      <p className="text-sm text-muted">{apt.departmentName}</p>
                      <p className="text-sm">{apt.date} at {apt.time}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                      apt.status === "confirmed" ? "bg-green-100 text-green-700" :
                      apt.status === "completed" ? "bg-blue-100 text-blue-700" :
                      apt.status === "cancelled" ? "bg-red-100 text-red-700" :
                      "bg-yellow-100 text-yellow-700"
                    }`}>{apt.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "lab-reports" && (
          <div>
            <h2 className="text-xl font-bold mb-6">Lab Reports Download</h2>
            {labReports.length === 0 ? (
              <div className="card text-center py-12 text-muted">No lab reports available</div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {labReports.map((report) => (
                  <div key={report.id} className="card">
                    <div className="portal-card-actions">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold">{report.testName}</h3>
                        <p className="text-sm text-muted">{report.date}</p>
                        <p className="text-sm mt-2">{report.result}</p>
                        <span className="inline-block mt-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded">{report.status}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => downloadLabReport(report)}
                        disabled={downloadingId === report.id}
                        className="btn-outline text-sm py-2 w-full sm:w-auto min-h-11 touch-manipulation disabled:opacity-60 shrink-0"
                      >
                        <Download className="w-4 h-4" />
                        {downloadingId === report.id ? "Downloading..." : "Download Report"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "prescriptions" && (
          <div>
            <h2 className="text-xl font-bold mb-6">Prescription Records</h2>
            {prescriptions.length === 0 ? (
              <div className="card text-center py-12 text-muted">No prescriptions found</div>
            ) : (
              <div className="space-y-4">
                {prescriptions.map((rx) => (
                  <div key={rx.id} className="card">
                    <div className="flex justify-between mb-3">
                      <h3 className="font-bold">{rx.doctorName}</h3>
                      <span className="text-sm text-muted">{rx.date}</span>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-4">
                      <p className="text-sm font-medium mb-2">Medicines:</p>
                      <pre className="text-sm whitespace-pre-wrap">{rx.medicines}</pre>
                    </div>
                    {rx.notes && <p className="text-sm text-muted mt-3">Notes: {rx.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "history" && (
          <div>
            <h2 className="text-xl font-bold mb-6">Medical History</h2>
            <div className="card">
              <div className="grid sm:grid-cols-2 gap-6 mb-6">
                <div><span className="text-muted text-sm">Name</span><p className="font-medium">{patient?.name}</p></div>
                <div><span className="text-muted text-sm">Patient ID</span><p className="font-medium">{patient?.patientId}</p></div>
                <div><span className="text-muted text-sm">Email</span><p className="font-medium">{patient?.email}</p></div>
                <div><span className="text-muted text-sm">Phone</span><p className="font-medium">{patient?.phone}</p></div>
                <div><span className="text-muted text-sm">Date of Birth</span><p className="font-medium">{patient?.dateOfBirth}</p></div>
                <div><span className="text-muted text-sm">Gender</span><p className="font-medium">{patient?.gender}</p></div>
              </div>
              <h3 className="font-bold mb-4 flex items-center gap-2"><FileText className="w-5 h-5 text-primary" /> Summary</h3>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-primary-light rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-primary">{appointments.length}</p>
                  <p className="text-sm text-muted">Appointments</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-secondary">{labReports.length}</p>
                  <p className="text-sm text-muted">Lab Reports</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-green-600">{prescriptions.length}</p>
                  <p className="text-sm text-muted">Prescriptions</p>
                </div>
              </div>
            </div>
          </div>
        )}
        </>
        )}
      </div>

      {showBooking && patient && (
        <PortalAppointmentBooking
          patient={patient}
          onClose={() => setShowBooking(false)}
          onBooked={() => loadPatientData(patient.patientId)}
        />
      )}
    </div>
  );
}
