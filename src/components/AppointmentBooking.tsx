"use client";

import { useState } from "react";
import { Calendar, MessageCircle } from "lucide-react";
import type { HospitalContent } from "@/types";
import AppointmentForm from "@/components/AppointmentForm";
import WhatsAppAppointmentAutomation from "@/components/WhatsAppAppointmentAutomation";

interface AppointmentBookingProps {
  content: HospitalContent;
}

export default function AppointmentBooking({ content }: AppointmentBookingProps) {
  const [mode, setMode] = useState<"online" | "whatsapp">("online");

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto mb-8">
        <button
          type="button"
          onClick={() => setMode("online")}
          className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold border-2 transition-all ${
            mode === "online"
              ? "border-primary bg-primary text-white"
              : "border-border bg-white text-foreground hover:border-primary"
          }`}
        >
          <Calendar className="w-5 h-5" />
          Online Booking
        </button>
        <button
          type="button"
          onClick={() => setMode("whatsapp")}
          className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold border-2 transition-all ${
            mode === "whatsapp"
              ? "border-[#25d366] bg-[#25d366] text-white"
              : "border-border bg-white text-foreground hover:border-[#25d366]"
          }`}
        >
          <MessageCircle className="w-5 h-5" />
          WhatsApp Automation
        </button>
      </div>

      {mode === "online" ? (
        <AppointmentForm content={content} />
      ) : (
        <div className="max-w-2xl mx-auto">
          <WhatsAppAppointmentAutomation content={content} />
        </div>
      )}
    </div>
  );
}
