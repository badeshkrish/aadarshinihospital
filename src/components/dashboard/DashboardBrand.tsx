import HospitalLogo from "@/components/HospitalLogo";
import HospitalBrandName from "@/components/HospitalBrandName";
import type { PortalTheme } from "./portal-theme";

interface DashboardBrandProps {
  subtitle?: string;
  size?: number;
  theme?: PortalTheme | "default";
  dark?: boolean;
  compact?: boolean;
  animated?: boolean;
  nameSize?: "sidebar" | "login" | "topbar" | "topbarLg" | "headerCompact" | "sm" | "md";
  brandClassName?: string;
}

export default function DashboardBrand({
  subtitle,
  size = 44,
  theme = "default",
  dark = false,
  compact = false,
  animated = false,
  nameSize = "sidebar",
  brandClassName = "",
}: DashboardBrandProps) {
  return (
    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
      <HospitalLogo
        size={size}
        className={`shadow-md shrink-0 ${
          dark ? "ring-2 ring-white/40" : "ring-2 ring-primary/20"
        }`}
      />
      {!compact && (
        <div className="min-w-0 flex flex-col gap-0.5">
          <HospitalBrandName
            name="Aadarshini Hospital"
            size={nameSize}
            portalTheme={theme === "default" ? undefined : theme}
            onDark={dark}
            animated={animated}
            as="span"
            className={`block leading-snug whitespace-normal ${brandClassName}`}
          />
          {subtitle && (
            <p
              className={`text-[10px] sm:text-[11px] leading-tight font-medium tracking-wide uppercase ${
                dark ? "text-white/85" : "text-muted"
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
