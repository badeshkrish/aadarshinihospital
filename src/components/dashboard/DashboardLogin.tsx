import { LogIn, type LucideIcon } from "lucide-react";
import DashboardBrand from "./DashboardBrand";
import DashboardDisplayMenu from "./DashboardDisplayMenu";
import { DASHBOARD_LOGO_SIZE } from "@/lib/dashboard/sidebar-layout";
import { portalThemes, type PortalTheme } from "./portal-theme";
import type { DashboardDisplayMenuProps } from "./useDashboardDisplay";

interface DashboardLoginProps {
  title: string;
  subtitle: string;
  theme: PortalTheme;
  icon?: LucideIcon;
  username: string;
  password: string;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  displayMenu?: DashboardDisplayMenuProps;
  portalClassName?: string;
  portalProps?: Record<string, string>;
}

export default function DashboardLogin({
  title,
  subtitle,
  theme,
  icon: Icon,
  username,
  password,
  onUsernameChange,
  onPasswordChange,
  onSubmit,
  displayMenu,
  portalClassName = "",
  portalProps = {},
}: DashboardLoginProps) {
  const t = portalThemes[theme];

  return (
    <div
      className={`min-h-[100dvh] ${t.loginBg} flex items-center justify-center p-4 sm:p-6 safe-area-pt safe-area-pb relative overflow-hidden dashboard-main ${portalClassName}`}
      {...portalProps}
    >
      {displayMenu && (
        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 safe-area-pt">
          <DashboardDisplayMenu {...displayMenu} variant="login" />
        </div>
      )}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-white blur-3xl" />
        <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-white blur-3xl" />
      </div>
      <div className="card max-w-md w-full relative shadow-2xl border-0 ring-1 ring-white/20 mx-auto p-5 sm:p-6">
        <div className="text-center mb-6">
          <div className="flex flex-col items-center mb-4 gap-3">
            <DashboardBrand
              subtitle="Specialty Hospital"
              size={DASHBOARD_LOGO_SIZE.login}
              theme={theme}
              animated
              nameSize="login"
              brandClassName="dashboard-header-brand"
            />
          </div>
          {Icon && (
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <Icon className="w-5 h-5 text-primary" />
            </div>
          )}
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          <p className="text-muted text-sm mt-2">{subtitle}</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="label">Username</label>
            <input
              className="input-field"
              value={username}
              onChange={(e) => onUsernameChange(e.target.value)}
              autoComplete="username"
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          <button type="submit" className={`${t.loginButton} w-full justify-center min-h-11`}>
            <LogIn className="w-4 h-4" /> Login
          </button>
        </form>
      </div>
    </div>
  );
}
