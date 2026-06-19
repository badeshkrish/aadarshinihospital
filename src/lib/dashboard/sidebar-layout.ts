/** Shared compact sidebar width for management sliding menu */
export const SIDEBAR_WIDTH = "13.5rem";

/** Logo sizes for admin, management, and editor dashboards */
export const DASHBOARD_LOGO_SIZE = {
  topBar: 56,
  sidebar: 44,
  login: 96,
} as const;

export const sidebarNavButtonClass = (isActive: boolean, activeNavClass: string) =>
  `w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left transition-colors duration-200 touch-manipulation min-h-11 md:min-h-9 ${
    isActive
      ? activeNavClass
      : "hover:bg-slate-50 text-foreground active:bg-slate-100"
  }`;

export const sidebarIconBoxClass = (isActive: boolean, color: string) =>
  `w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
    isActive ? "bg-white/25" : color
  }`;
