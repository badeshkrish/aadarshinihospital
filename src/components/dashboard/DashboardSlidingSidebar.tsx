"use client";

import DashboardBrand from "./DashboardBrand";
import type { DashboardNavItem } from "./DashboardSidebar";
import { portalThemes, type PortalTheme } from "./portal-theme";
import {
  SIDEBAR_WIDTH,
  DASHBOARD_LOGO_SIZE,
  sidebarIconBoxClass,
  sidebarNavButtonClass,
} from "@/lib/dashboard/sidebar-layout";

interface DashboardSlidingSidebarProps {
  open: boolean;
  theme: PortalTheme;
  portalSubtitle: string;
  navItems: DashboardNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  navMenuExtra?: React.ReactNode;
  footer?: React.ReactNode;
}

export default function DashboardSlidingSidebar({
  open,
  theme,
  portalSubtitle,
  navItems,
  activeId,
  onSelect,
  navMenuExtra,
  footer,
}: DashboardSlidingSidebarProps) {
  const t = portalThemes[theme];

  return (
    <aside
      className="desktop-sidebar-panel hidden md:flex flex-col shrink-0 sticky top-0 h-[100dvh] min-h-0 bg-white border-r border-border shadow-sm overflow-hidden"
      style={{ width: open ? SIDEBAR_WIDTH : 0 }}
      aria-hidden={!open}
    >
      <div
        className="flex flex-col h-full min-h-0"
        style={{ width: SIDEBAR_WIDTH }}
      >
        <div
          className={`px-2.5 py-2 border-b shrink-0 ${t.sidebarHeader} text-white`}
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
        </div>

        <nav className="px-2 py-1.5 space-y-0.5 flex-1 overflow-y-auto overscroll-contain scroll-smooth">
          {navItems.map((item) => {
            const IconComp = item.icon;
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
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
                      className={`text-[10px] ${
                        isActive ? "text-white/80" : "text-muted"
                      }`}
                    >
                      {item.count} {item.countLabel ?? "items"}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
          {navMenuExtra && (
            <div className="pt-2 mt-1.5 border-t border-border">{navMenuExtra}</div>
          )}
        </nav>

        {footer && (
          <div className="px-2 py-2 border-t border-border bg-slate-50 space-y-1.5 shrink-0 safe-area-pb">
            {footer}
          </div>
        )}
      </div>
    </aside>
  );
}
