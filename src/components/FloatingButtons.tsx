"use client";

import { usePathname } from "next/navigation";

const HIDDEN_PATHS = ["/admin", "/editor", "/management", "/portal"];

export default function FloatingButtons() {
  const pathname = usePathname();

  const hidePublic = HIDDEN_PATHS.some((p) => pathname.startsWith(p));

  if (hidePublic) return null;

  return (
    <div className="floating-buttons">
      <a
        href="https://maps.google.com/?q=Aadarshini+Hospital+Marandahalli"
        target="_blank"
        rel="noopener noreferrer"
        className="direction-btn"
      >
        📍 Directions
      </a>

      <a href="tel:7010096929" className="call-btn">
        📞 Call Now
      </a>
    </div>
  );
}
