"use client";

import { useEffect, useState } from "react";
import { Calendar, Trash2, RefreshCw } from "lucide-react";
import type { Appointment } from "@/types";

export default function AdminAppointmentsSection() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/appointments");
    setAppointments(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: Appointment["status"]) => {
    await fetch("/api/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this appointment?")) return;
    await fetch(`/api/appointments?id=${id}`, { method: "DELETE" });
    load();
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-700";
      case "completed":
        return "bg-blue-100 text-blue-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <p className="text-sm text-muted">
            {appointments.length} online / WhatsApp / portal bookings
          </p>
          <p className="text-xs text-muted mt-1">
            Stored in JSON file locally — add MONGODB_URI in .env for MongoDB database
          </p>
        </div>
        <button type="button" onClick={load} className="btn-outline text-sm py-2">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="card text-center py-12 text-muted">Loading appointments...</div>
      ) : appointments.length === 0 ? (
        <div className="card text-center py-12 text-muted">No appointments yet</div>
      ) : (
        <div className="space-y-3">
          {appointments.map((apt) => (
            <div key={apt.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-bold flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    {apt.patientName}
                  </h3>
                  <p className="text-xs text-muted mt-1">
                    {apt.id} · {apt.source || "Online"} · {apt.createdAt}
                  </p>
                </div>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${statusColor(apt.status)}`}
                >
                  {apt.status}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 text-sm mb-3">
                <p><strong>Phone:</strong> {apt.phone || "—"}</p>
                <p><strong>Age:</strong> {apt.age || "—"}</p>
                <p><strong>Dept:</strong> {apt.departmentName}</p>
                <p><strong>Doctor:</strong> {apt.doctorName || "—"}</p>
                <p><strong>Date:</strong> {apt.date}</p>
                <p><strong>Time:</strong> {apt.time}</p>
              </div>
              {apt.symptoms && (
                <p className="text-sm text-muted mb-3">
                  <strong>Symptoms:</strong> {apt.symptoms}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <select
                  className="input-field py-2 text-sm w-auto"
                  value={apt.status}
                  onChange={(e) =>
                    updateStatus(apt.id, e.target.value as Appointment["status"])
                  }
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <button
                  type="button"
                  onClick={() => remove(apt.id)}
                  className="text-accent hover:bg-red-50 px-3 py-2 rounded-lg text-sm inline-flex items-center gap-1"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
