"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Phone, Menu, X } from "lucide-react";
import HospitalLogo from "@/components/HospitalLogo";
import HospitalBrandName from "@/components/HospitalBrandName";
import WelcomeRunningBar from "@/components/WelcomeRunningBar";
import type { HospitalContent } from "@/types";

interface HeaderProps {
  content: HospitalContent["header"];
}

export default function Header({ content }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header
      className={`site-header sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "site-header-scrolled bg-white/95 backdrop-blur-md shadow-lg"
          : "bg-white shadow-md"
      }`}
    >
      <WelcomeRunningBar
        hospitalName={content.hospitalName}
        compact={scrolled}
      />

      <div
        className={`site-container transition-all duration-300 ${
          scrolled ? "py-2" : "py-3 sm:py-4"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1"
            onClick={() => setMobileOpen(false)}
          >
            <HospitalLogo
              size={72}
              className={`shrink-0 transition-all duration-300 ${
                scrolled
                  ? "!w-11 !h-11 sm:!w-14 sm:!h-14"
                  : "!w-14 !h-14 sm:!w-16 sm:!h-16 md:!w-[72px] md:!h-[72px]"
              }`}
            />
            <div className="min-w-0">
              <HospitalBrandName
                name={content.hospitalName}
                as="h1"
                size={scrolled ? "headerCompact" : "header"}
                animated
                className="site-header-brand transition-all duration-300 break-words"
              />
              <p
                className={`text-sm sm:text-base font-medium text-muted hidden sm:block transition-all duration-300 ${
                  scrolled ? "opacity-0 max-h-0 overflow-hidden" : "opacity-100"
                }`}
              >
                Specialty Hospital
              </p>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <a href={`tel:${content.emergencyNumber}`} className="btn-accent text-sm py-2">
              <Phone className="w-4 h-4" />
              Call Us
            </a>
          </div>

          <button
            type="button"
            className="lg:hidden p-2.5 min-w-11 min-h-11 flex items-center justify-center rounded-lg hover:bg-slate-100 touch-manipulation shrink-0"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        <nav
          className={`lg:block mt-3 transition-all duration-300 ease-out ${
            mobileOpen
              ? "block max-h-[min(70vh,32rem)] opacity-100 overflow-y-auto overscroll-contain"
              : "hidden max-h-0 opacity-0 lg:max-h-none lg:opacity-100"
          }`}
        >
          <ul className="flex flex-col lg:flex-row lg:items-center lg:gap-1 lg:flex-wrap pb-2 lg:pb-0">
            {content.navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block px-4 py-3 sm:py-2 text-base sm:text-sm font-medium text-foreground hover:text-primary hover:bg-primary-light rounded-lg transition-colors touch-manipulation"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="lg:hidden mt-2 flex flex-col gap-2 px-4 pb-2">
              <a
                href={`tel:${content.emergencyNumber}`}
                className="btn-accent text-sm justify-center min-h-11"
              >
                <Phone className="w-4 h-4" /> Call Us
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
