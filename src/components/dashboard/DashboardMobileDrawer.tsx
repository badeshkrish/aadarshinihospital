"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import DashboardBrand from "./DashboardBrand";
import DashboardDisplayMenu from "./DashboardDisplayMenu";
import type { DashboardNavItem } from "./DashboardSidebar";
import { portalThemes, type PortalTheme } from "./portal-theme";
import type { DashboardDisplayMenuProps } from "./useDashboardDisplay";
import {
  SIDEBAR_WIDTH,
  DASHBOARD_LOGO_SIZE,
  sidebarIconBoxClass,
  sidebarNavButtonClass,
} from "@/lib/dashboard/sidebar-layout";

interface DashboardMobileDrawerProps {
  open: boolean;
  onClose: () => void;
  theme: PortalTheme;
  portalSubtitle: string;
  navItems: DashboardNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  footer?: React.ReactNode;
  displaySettings?: DashboardDisplayMenuProps;
  displaySettingsInNav?: boolean;
  navMenuExtra?: React.ReactNode;
}

export default function DashboardMobileDrawer({
  open,
  onClose,
  theme,
  portalSubtitle,
  navItems,
  activeId,
  onSelect,
  footer,
  displaySettings,
  displaySettingsInNav = false,
  navMenuExtra,
}: DashboardMobileDrawerProps) {
  const t = portalThemes[theme];

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 md:hidden transition-opacity duration-300 ${
        open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
      aria-hidden={!open}
    >
      <button
        type="button"
        className={`drawer-backdrop absolute inset-0 bg-black/50 backdrop-blur-sm ${
          open ? "opacity-100" : "opacity-0"
        }`}
        aria-label="Close menu"
        onClick={onClose}
        tabIndex={open ? 0 : -1}
      />
      <aside
        className={`drawer-panel absolute inset-y-0 left-0 bg-white shadow-2xl flex flex-col safe-area-pb ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ width: `min(100%, ${SIDEBAR_WIDTH})` }}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
      >
        <div
          className={`px-2.5 py-2 border-b ${t.sidebarHeader} text-white flex items-start justify-between gap-2 shrink-0`}
        >
          <DashboardBrand
            subtitle={portalSubtitle}
            size={DASHBOARD_LOGO_SIZE.sidebar}
            theme={theme}
            dark
            animated
            nameSize="sidebar"
            brandClassName="dashboard-header-brand"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-white/15 hover:bg-white/25 min-h-9 min-w-9 flex items-center justify-center touch-manipulation shrink-0"
            aria-label="Close"
            tabIndex={open ? 0 : -1}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="px-2 py-1.5 space-y-0.5 flex-1 overflow-y-auto overscroll-contain scroll-smooth">
          {navItems.map((item) => {
            const IconComp = item.icon;
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item.id);
                  onClose();
                }}
                tabIndex={open ? 0 : -1}
                className={sidebarNavButtonClass(isActive, t.activeNav)}
              >
                <div className={sidebarIconBoxClass(isActive, item.color)}>
                  <IconComp className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="min-w-0 leading-tight">
                  <span className="font-semibold text-xs block truncate">
                    {item.label}
                  </span>
                  {item.count !== null && item.count !== undefined && (
                    <span
                      className={`text-[10px] ${isActive ? "text-white/80" : "text-muted"}`}
                    >
                      {item.count} {item.countLabel ?? "items"}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
          {displaySettingsInNav && displaySettings && (
            <div className="pt-2 mt-1.5 border-t border-border">
              <DashboardDisplayMenu {...displaySettings} variant="drawer" />
            </div>
          )}
          {navMenuExtra && (
            <div className="pt-2 mt-1.5 border-t border-border">{navMenuExtra}</div>
          )}
        </nav>
        {footer && (
          <div className="px-2 py-2 border-t border-border bg-slate-50 space-y-1.5 safe-area-pb shrink-0">
            {!displaySettingsInNav && displaySettings && (
              <DashboardDisplayMenu {...displaySettings} variant="drawer" />
            )}
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
}
