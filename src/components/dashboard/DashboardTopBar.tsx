import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import DashboardBrand from "./DashboardBrand";
import DashboardDisplayMenu from "./DashboardDisplayMenu";
import type { DashboardNavItem } from "./DashboardSidebar";
import { DASHBOARD_LOGO_SIZE } from "@/lib/dashboard/sidebar-layout";
import { portalThemes, type PortalTheme } from "./portal-theme";
import type { DashboardDisplayMenuProps } from "./useDashboardDisplay";

interface DashboardTopBarProps {
  theme: PortalTheme;
  sectionTitle: string;
  sectionSubtitle?: string;
  brandSubtitle?: string;
  sectionIcon?: LucideIcon;
  sectionColor?: string;
  menuItems?: DashboardNavItem[];
  activeMenuId?: string;
  onMenuSelect?: (id: string) => void;
  mobileSelect?: React.ReactNode;
  actions?: React.ReactNode;
  showLogo?: boolean;
  brandNameSize?: "sidebar" | "login" | "topbar" | "topbarLg" | "headerCompact" | "sm" | "md";
  onOpenMobileMenu?: () => void;
  sideNav?: boolean;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  collapsibleNav?: boolean;
  navExpanded?: boolean;
  onToggleNav?: () => void;
  navFooter?: React.ReactNode;
  displaySettings?: DashboardDisplayMenuProps;
  displaySettingsInNav?: boolean;
  navMenuExtra?: React.ReactNode;
}

export default function DashboardTopBar({
  theme,
  sectionTitle,
  sectionSubtitle,
  brandSubtitle,
  sectionIcon: SectionIcon,
  sectionColor,
  menuItems,
  activeMenuId,
  onMenuSelect,
  mobileSelect,
  actions,
  showLogo = true,
  brandNameSize = "topbar",
  onOpenMobileMenu,
  sideNav = false,
  sidebarOpen = true,
  onToggleSidebar,
  collapsibleNav = false,
  navExpanded = true,
  onToggleNav,
  navFooter,
  displaySettings,
  displaySettingsInNav = false,
  navMenuExtra,
}: DashboardTopBarProps) {
  const t = portalThemes[theme];
  const useDrawerOnMobile = Boolean(onOpenMobileMenu);
  const showCollapsibleDesktopNav =
    !sideNav &&
    collapsibleNav &&
    menuItems &&
    menuItems.length > 0 &&
    onMenuSelect;

  const showSidebarToggle = sideNav && onToggleSidebar;

  const navButtonClass = (isActive: boolean) =>
    `flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-all touch-manipulation min-h-10 ${
      isActive
        ? "bg-white text-slate-900 shadow-md"
        : "text-white/90 hover:bg-white/15 active:bg-white/20"
    }`;

  return (
    <header className={`${t.topBar} text-white sticky top-0 z-40 shadow-lg safe-area-pt`}>
      <div className="px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          {showSidebarToggle && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="hidden md:flex items-center gap-2 px-3 py-2.5 rounded-lg bg-white/15 hover:bg-white/25 min-h-11 touch-manipulation shrink-0 border border-white/20"
              aria-label={sidebarOpen ? "Close sidebar menu" : "Open sidebar menu"}
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-5 h-5" />
              ) : (
                <PanelLeftOpen className="w-5 h-5" />
              )}
              <span className="text-sm font-medium hidden lg:inline">Menu</span>
            </button>
          )}

          {showCollapsibleDesktopNav && onToggleNav && (
            <button
              type="button"
              onClick={onToggleNav}
              className="hidden md:flex items-center gap-2 px-3 py-2.5 rounded-lg bg-white/15 hover:bg-white/25 min-h-11 touch-manipulation shrink-0 border border-white/20"
              aria-label={navExpanded ? "Collapse menu" : "Expand menu"}
              aria-expanded={navExpanded}
            >
              {navExpanded ? (
                <PanelLeftClose className="w-5 h-5" />
              ) : (
                <PanelLeftOpen className="w-5 h-5" />
              )}
              <span className="text-sm font-medium hidden lg:inline">Menu</span>
            </button>
          )}

          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="md:hidden p-2.5 rounded-lg bg-white/15 hover:bg-white/25 min-h-11 min-w-11 flex items-center justify-center touch-manipulation shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          {showLogo && (
            <div className="min-w-0 flex-1 sm:flex-initial">
              <DashboardBrand
                subtitle={brandSubtitle ?? sectionTitle}
                size={DASHBOARD_LOGO_SIZE.topBar}
                theme={theme}
                dark
                nameSize={brandNameSize}
                animated
                brandClassName="dashboard-header-brand"
              />
            </div>
          )}

          {SectionIcon && sectionColor && (
            <div
              className={`w-9 h-9 ${sectionColor} rounded-lg flex items-center justify-center shrink-0 hidden sm:flex lg:hidden shadow-md`}
            >
              <SectionIcon className="w-4 h-4 text-white" />
            </div>
          )}

          <div className="min-w-0 hidden lg:block border-l border-white/20 pl-3">
            <h2 className="font-bold text-base sm:text-lg truncate">{sectionTitle}</h2>
            {sectionSubtitle && (
              <p className="text-xs text-white/75 truncate">{sectionSubtitle}</p>
            )}
          </div>
        </div>

        {!collapsibleNav && menuItems && menuItems.length > 0 && onMenuSelect && (
          <nav className="hidden xl:flex items-center gap-1 bg-black/20 backdrop-blur-sm rounded-xl p-1 order-3 xl:order-2 w-full xl:w-auto overflow-x-auto scrollbar-thin">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenuId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onMenuSelect(item.id)}
                  className={navButtonClass(isActive)}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2 shrink-0 order-2 xl:order-3">
          {displaySettings && !displaySettingsInNav && (
            <DashboardDisplayMenu {...displaySettings} variant="header" />
          )}
          {mobileSelect}
          {actions}
        </div>
      </div>

      {/* Mobile: current section label */}
      {useDrawerOnMobile && (
        <div className="md:hidden px-3 pb-2 flex items-center gap-2">
          {SectionIcon && sectionColor && (
            <div className={`w-8 h-8 ${sectionColor} rounded-lg flex items-center justify-center shrink-0 shadow-sm`}>
              <SectionIcon className="w-4 h-4 text-white" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-bold text-sm text-white leading-tight">{sectionTitle}</p>
            {sectionSubtitle && (
              <p className="text-[11px] text-white/70 truncate">{sectionSubtitle}</p>
            )}
          </div>
        </div>
      )}

      {/* Desktop: collapsible navigation panel */}
      {showCollapsibleDesktopNav && (
        <div
          className={`hidden md:grid transition-[grid-template-rows] duration-300 ease-in-out ${
            navExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <div className="px-3 sm:px-6 pb-3 border-t border-white/10">
              <nav className="flex flex-wrap items-center gap-1.5 bg-black/20 backdrop-blur-sm rounded-xl p-2 mt-3">
                {menuItems!.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeMenuId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onMenuSelect!(item.id)}
                      className={navButtonClass(isActive)}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                      {item.count !== null && item.count !== undefined && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                            isActive ? "bg-slate-200 text-slate-700" : "bg-white/20 text-white/90"
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
              {displaySettingsInNav && displaySettings && (
                <div className="mt-3 pt-3 border-t border-white/10">
                  <DashboardDisplayMenu {...displaySettings} variant="nav" />
                </div>
              )}
              {navMenuExtra && (
                <div className="mt-3 pt-3 border-t border-white/10">
                  {navMenuExtra}
                </div>
              )}
              {navFooter && (
                <div className="flex flex-wrap items-center gap-4 mt-3 pt-3 border-t border-white/10 text-sm">
                  {navFooter}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Legacy inline tabs when not using collapsible nav */}
      {!collapsibleNav && !useDrawerOnMobile && menuItems && menuItems.length > 0 && onMenuSelect && (
        <div className="xl:hidden px-3 pb-3 overflow-x-auto scrollbar-thin touch-pan-x">
          <nav className="flex items-center gap-1 bg-black/20 backdrop-blur-sm rounded-xl p-1 min-w-max">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenuId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onMenuSelect(item.id)}
                  className={navButtonClass(isActive)}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
