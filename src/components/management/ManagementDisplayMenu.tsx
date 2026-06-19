"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Minus, Palette, Plus, RotateCcw, Type } from "lucide-react";
import {
  FONT_STYLE_OPTIONS,
  MAX_TEXT_SIZE,
  MIN_TEXT_SIZE,
  TEXT_COLOR_OPTIONS,
  TEXT_SIZE_PRESETS,
} from "@/lib/management/management-display-settings";
import type { ManagementDisplayMenuProps } from "./useManagementDisplay";

interface ManagementDisplayMenuPropsExtended extends ManagementDisplayMenuProps {
  variant?: "drawer" | "nav" | "sidebar";
}

function usePanelPosition(open: boolean, anchorRef: React.RefObject<HTMLDivElement | null>) {
  const [style, setStyle] = useState<CSSProperties>({});
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open || !anchorRef.current) return;

    const update = () => {
      const rect = anchorRef.current!.getBoundingClientRect();
      const panelWidth = 240;
      const gap = 8;
      const isMobile = window.innerWidth < 768;

      if (isMobile) {
        setStyle({
          position: "fixed",
          left: 12,
          right: 12,
          bottom: 16,
          width: "auto",
          maxHeight: "65vh",
          zIndex: 200,
        });
        return;
      }

      let left = rect.right + gap;
      let top = rect.top;

      if (left + panelWidth > window.innerWidth - 12) {
        left = Math.max(12, rect.left - panelWidth - gap);
      }
      if (top + 420 > window.innerHeight - 12) {
        top = Math.max(12, window.innerHeight - 420);
      }

      setStyle({
        position: "fixed",
        left,
        top,
        width: panelWidth,
        maxHeight: "min(70vh, 420px)",
        zIndex: 200,
      });
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, anchorRef]);

  return { style, mounted };
}

export default function ManagementDisplayMenu({
  textSizePx,
  textColor,
  fontStyle,
  onTextSizeChange,
  onTextColorChange,
  onFontStyleChange,
  onReset,
  variant = "sidebar",
}: ManagementDisplayMenuPropsExtended) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const { style: panelStyle, mounted } = usePanelPosition(open, rootRef);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target)) return;
      const panel = document.getElementById("mgmt-display-settings-panel");
      if (panel?.contains(target)) return;
      setOpen(false);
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
    variant === "nav"
      ? "w-full sm:w-auto flex items-center gap-2 text-sm text-white/90 hover:bg-white/15 active:bg-white/20 px-4 py-3 rounded-xl touch-manipulation min-h-[52px] border border-white/20 bg-white/5"
      : variant === "sidebar"
        ? "w-full flex items-center justify-center gap-1.5 text-[11px] text-foreground hover:bg-slate-100 px-2 py-1.5 rounded-md bg-white border border-border touch-manipulation min-h-8"
        : "w-full flex items-center justify-center gap-1.5 text-xs text-foreground hover:bg-slate-100 px-2 py-2 rounded-md bg-white border border-border touch-manipulation min-h-9";

  const stepSize = (delta: number) => {
    onTextSizeChange(
      Math.min(MAX_TEXT_SIZE, Math.max(MIN_TEXT_SIZE, textSizePx + delta))
    );
  };

  const panel = open && mounted ? (
    <div
      id="mgmt-display-settings-panel"
      role="dialog"
      aria-label="Text appearance settings"
      style={panelStyle}
      className="rounded-lg bg-white text-foreground shadow-2xl border border-border overflow-hidden flex flex-col"
    >
      <div className="px-2.5 py-2 border-b border-border bg-slate-50 shrink-0">
        <p className="font-bold text-xs text-foreground">Text & Font</p>
        <p className="text-[10px] text-muted mt-0.5 leading-tight">
          Size, color & font for billing forms
        </p>
      </div>

      <div className="p-2.5 space-y-3 overflow-y-auto overscroll-contain">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted mb-1.5 flex items-center gap-1">
            <Type className="w-3 h-3" /> Size (px)
          </p>
          <div className="flex items-center gap-1.5 mb-1.5">
            <button
              type="button"
              onClick={() => stepSize(-1)}
              disabled={textSizePx <= MIN_TEXT_SIZE}
              className="btn-outline p-1 min-h-8 min-w-8 text-xs disabled:opacity-40"
              aria-label="Decrease text size"
            >
              <Minus className="w-3 h-3" />
            </button>
            <input
              type="number"
              min={MIN_TEXT_SIZE}
              max={MAX_TEXT_SIZE}
              value={textSizePx}
              onChange={(e) =>
                onTextSizeChange(
                  Math.min(
                    MAX_TEXT_SIZE,
                    Math.max(MIN_TEXT_SIZE, parseInt(e.target.value, 10) || MIN_TEXT_SIZE)
                  )
                )
              }
              className="input-field text-center font-bold flex-1 !py-1 !min-h-8 text-xs"
            />
            <button
              type="button"
              onClick={() => stepSize(1)}
              disabled={textSizePx >= MAX_TEXT_SIZE}
              className="btn-outline p-1 min-h-8 min-w-8 text-xs disabled:opacity-40"
              aria-label="Increase text size"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1">
            {TEXT_SIZE_PRESETS.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => onTextSizeChange(size)}
                className={`text-[10px] px-1.5 py-1 rounded-full border touch-manipulation ${
                  textSizePx === size
                    ? "border-primary bg-primary-light text-primary-dark font-semibold"
                    : "border-border hover:border-primary/40"
                }`}
              >
                {size}px
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted mb-1.5 flex items-center gap-1">
            <Palette className="w-3 h-3" /> Color
          </p>
          <div className="grid grid-cols-3 gap-1 mb-1.5">
            {TEXT_COLOR_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onTextColorChange(opt.color)}
                title={opt.label}
                className={`flex flex-col items-center gap-0.5 p-1 rounded-md border transition-colors touch-manipulation ${
                  textColor.toLowerCase() === opt.color.toLowerCase()
                    ? "border-primary bg-primary-light ring-1 ring-primary/30"
                    : "border-border hover:border-primary/40"
                }`}
              >
                <span
                  className="w-5 h-5 rounded-full border border-white shadow-sm"
                  style={{ backgroundColor: opt.color }}
                />
                <span className="text-[9px] font-medium leading-none">{opt.label}</span>
              </button>
            ))}
          </div>
          <label className="flex items-center gap-1.5 text-[10px] text-muted">
            <span>Custom</span>
            <input
              type="color"
              value={textColor}
              onChange={(e) => onTextColorChange(e.target.value)}
              className="w-7 h-6 rounded border border-border cursor-pointer p-0"
            />
            <span className="font-mono text-[9px]">{textColor}</span>
          </label>
        </div>

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted mb-1.5">
            Font
          </p>
          <div className="grid grid-cols-1 gap-1 max-h-36 overflow-y-auto">
            {FONT_STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onFontStyleChange(opt.id)}
                className={`flex items-center justify-between gap-1 px-2 py-1.5 rounded-md border text-left transition-colors touch-manipulation ${
                  fontStyle === opt.id
                    ? "border-primary bg-primary-light text-primary-dark font-semibold"
                    : "border-border hover:border-primary/40 hover:bg-slate-50"
                }`}
              >
                <span className="text-[11px] truncate">{opt.label}</span>
                <span
                  className="text-sm font-bold shrink-0"
                  style={{ fontFamily: opt.family }}
                >
                  {opt.sample}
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
          className="w-full flex items-center justify-center gap-1.5 text-[11px] text-muted hover:text-foreground border border-border rounded-md py-1.5 hover:bg-slate-50 touch-manipulation min-h-8"
        >
          <RotateCcw className="w-3 h-3" /> Reset to Default
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={triggerClass}
        aria-label="Text size, color and font settings"
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Type className="w-3.5 h-3.5 shrink-0" />
        <span className="font-medium">Text & Font</span>
      </button>

      {panel && createPortal(panel, document.body)}
    </div>
  );
}
