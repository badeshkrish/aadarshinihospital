import { MessageCircle } from "lucide-react";
import { WHATSAPP_APPOINTMENT_URL } from "@/lib/whatsapp";

interface WhatsAppBookButtonProps {
  className?: string;
  showIcon?: boolean;
}

export default function WhatsAppBookButton({
  className = "",
  showIcon = true,
}: WhatsAppBookButtonProps) {
  return (
    <a
      href={WHATSAPP_APPOINTMENT_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 bg-[#25d366] hover:bg-[#1da851] text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 hover:scale-105 shadow-md ${className}`}
    >
      {showIcon && <MessageCircle className="w-5 h-5" />}
      Book via WhatsApp
    </a>
  );
}

export { WHATSAPP_APPOINTMENT_URL };
