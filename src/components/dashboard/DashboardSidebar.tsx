import type { LucideIcon } from "lucide-react";
import DashboardBrand from "./DashboardBrand";
import { DASHBOARD_LOGO_SIZE } from "@/lib/dashboard/sidebar-layout";
import { portalThemes, type PortalTheme } from "./portal-theme";

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  color: string;
  count?: number | null;
  countLabel?: string;
}

interface DashboardSidebarProps {
  theme: PortalTheme;
  portalSubtitle: string;
  navItems: DashboardNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  footer?: React.ReactNode;
}

export default function DashboardSidebar({
  theme,
  portalSubtitle,
  navItems,
  activeId,
  onSelect,
  footer,
}: DashboardSidebarProps) {
  const t = portalThemes[theme];

  return (
    <aside className="w-72 bg-white border-r border-border shrink-0 hidden md:flex flex-col shadow-sm">
      <div className={`p-5 border-b border-white/10 ${t.sidebarHeader} text-white`}>
        <DashboardBrand
          subtitle={portalSubtitle}
          size={DASHBOARD_LOGO_SIZE.sidebar}
          theme={theme}
          dark
          animated
          brandClassName="dashboard-header-brand"
        />
      </div>
      <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
        {navItems.map((item) => {
          const IconComp = item.icon;
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all ${
                isActive
                  ? `${t.activeNav}`
                  : "hover:bg-slate-50 text-foreground"
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  isActive ? "bg-white/25" : item.color
                }`}
              >
                <IconComp className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <span className="font-semibold text-sm block">{item.label}</span>
                {item.count !== null && item.count !== undefined && (
                  <span
                    className={`text-xs ${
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
      </nav>
      {footer && (
        <div className="p-4 border-t border-border bg-slate-50/80 space-y-2">
          {footer}
        </div>
      )}
    </aside>
  );
}
