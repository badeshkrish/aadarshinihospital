export type PortalTheme = "admin" | "editor" | "management";

export const portalThemes: Record<
  PortalTheme,
  {
    pageBg: string;
    loginBg: string;
    sidebarHeader: string;
    topBar: string;
    activeNav: string;
    loginButton: string;
    cardAccent: string;
  }
> = {
  admin: {
    pageBg: "bg-gradient-to-br from-teal-50/80 via-slate-50 to-emerald-50/60",
    loginBg: "bg-gradient-to-br from-teal-800 via-primary to-emerald-900",
    sidebarHeader: "bg-gradient-to-br from-teal-600 via-primary to-emerald-700",
    topBar: "bg-gradient-to-r from-teal-600 via-primary to-emerald-600",
    activeNav: "bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-lg",
    loginButton: "btn-primary",
    cardAccent: "border-teal-200 hover:border-primary",
  },
  editor: {
    pageBg: "bg-gradient-to-br from-indigo-50/80 via-slate-50 to-violet-50/60",
    loginBg: "bg-gradient-to-br from-indigo-900 via-violet-700 to-purple-900",
    sidebarHeader: "bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700",
    topBar: "bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700",
    activeNav: "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg",
    loginButton: "btn-primary",
    cardAccent: "border-indigo-200 hover:border-violet-500",
  },
  management: {
    pageBg: "bg-gradient-to-br from-blue-50/80 via-slate-50 to-indigo-50/60",
    loginBg: "bg-gradient-to-br from-slate-900 via-secondary to-indigo-950",
    sidebarHeader: "bg-gradient-to-br from-slate-900 via-secondary to-indigo-900",
    topBar: "bg-gradient-to-r from-slate-900 via-secondary to-indigo-900",
    activeNav: "bg-gradient-to-r from-secondary to-indigo-700 text-white shadow-lg",
    loginButton: "btn-secondary",
    cardAccent: "border-blue-200 hover:border-secondary",
  },
};
