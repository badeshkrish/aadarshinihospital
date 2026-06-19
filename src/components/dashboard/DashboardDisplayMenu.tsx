"use client";

import { useEffect, useRef, useState } from "react";
import { Palette, RotateCcw, Type } from "lucide-react";
import {
  COLOR_THEME_OPTIONS,
  PORTAL_DISPLAY_LABELS,
  PORTAL_SETTINGS_BUTTON_LABELS,
  TEXT_SIZE_OPTIONS,
} from "@/lib/dashboard-display-settings";
import type { DashboardDisplayMenuProps } from "./useDashboardDisplay";

interface DashboardDisplayMenuPropsExtended extends DashboardDisplayMenuProps {
  variant?: "header" | "login" | "drawer" | "nav";
}

export default function DashboardDisplayMenu({
  portal,
  textSize,
  colorTheme,
  onTextSizeChange,
  onColorThemeChange,
  onReset,
  variant = "header",
}: DashboardDisplayMenuPropsExtended) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const pageLabel = PORTAL_SETTINGS_BUTTON_LABELS[portal];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const triggerClass =
    variant === "header"
      ? "flex items-center gap-1.5 text-sm bg-white/15 hover:bg-white/25 active:bg-white/30 px-3 py-2.5 rounded-lg min-h-11 touch-manipulation border border-white/20 text-white"
      : variant === "nav"
        ? "w-full sm:w-auto flex items-center gap-2 text-sm text-white/90 hover:bg-white/15 active:bg-white/20 px-4 py-3 rounded-xl touch-manipulation min-h-[52px] border border-white/20 bg-white/5"
        : variant === "drawer"
          ? "w-full flex items-center justify-center gap-2 text-sm text-foreground hover:bg-slate-100 px-3 py-3 rounded-lg bg-white border border-border touch-manipulation min-h-11"
          : "flex items-center gap-1.5 text-sm bg-white hover:bg-slate-50 px-3 py-2.5 rounded-lg min-h-11 touch-manipulation border border-border text-foreground shadow-sm";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={triggerClass}
        aria-label={`${pageLabel} — text size and color`}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Type className="w-4 h-4 shrink-0" />
        <span className="font-medium text-xs sm:text-sm">{pageLabel}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Page display settings"
          className={`absolute rounded-xl bg-white text-foreground shadow-2xl border border-border z-50 overflow-hidden w-[min(100vw-1.5rem,18rem)] ${
            variant === "drawer" || variant === "nav"
              ? "left-0 bottom-full mb-2"
              : "right-0 top-full mt-2"
          }`}
        >
          <div className="px-4 py-3 border-b border-border bg-slate-50">
            <p className="font-bold text-sm text-foreground">Page Settings</p>
            <p className="text-xs text-muted mt-0.5">
              {PORTAL_DISPLAY_LABELS[portal]} only — not shared with other pages
            </p>
          </div>

          <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted mb-2 flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5" /> Text Size
              </p>
              <div className="grid grid-cols-2 gap-2">
                {TEXT_SIZE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onTextSizeChange(opt.id)}
                    className={`px-3 py-2.5 rounded-lg text-left border transition-colors touch-manipulation min-h-11 ${
                      textSize === opt.id
                        ? "border-primary bg-primary-light text-primary-dark font-semibold"
                        : "border-border hover:border-primary/40 hover:bg-slate-50"
                    }`}
                  >
                    <span className="block text-sm font-medium">{opt.label}</span>
                    <span className="block text-[10px] text-muted">{opt.hint}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted mb-2 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5" /> Color Theme
              </p>
              <div className="grid grid-cols-3 gap-2">
                {COLOR_THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onColorThemeChange(opt.id)}
                    title={opt.label}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-lg border transition-colors touch-manipulation ${
                      colorTheme === opt.id
                        ? "border-primary bg-primary-light ring-2 ring-primary/30"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-full border-2 border-white shadow-md"
                      style={{ backgroundColor: opt.swatch }}
                    />
                    <span className="text-[10px] font-medium text-center leading-tight">
                      {opt.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onReset();
                setOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 text-sm text-muted hover:text-foreground border border-border rounded-lg py-2.5 hover:bg-slate-50 touch-manipulation min-h-11"
            >
              <RotateCcw className="w-4 h-4" /> Reset This Page
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
