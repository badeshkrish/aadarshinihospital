interface HospitalBrandNameProps {
  name?: string;
  className?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "header" | "headerCompact" | "sidebar" | "login" | "topbar" | "topbarLg";
  variant?: "default" | "light";
  portalTheme?: "admin" | "editor" | "management";
  onDark?: boolean;
  animated?: boolean;
  as?: "span" | "h1" | "h2" | "h3" | "p";
}

function splitHospitalName(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length <= 1) {
    return { primary: name.toUpperCase(), secondary: "" };
  }
  return {
    primary: parts[0].toUpperCase(),
    secondary: parts.slice(1).join(" ").toUpperCase(),
  };
}

const sizeClasses = {
  xs: "text-sm sm:text-base",
  sm: "text-xl sm:text-2xl",
  md: "text-3xl md:text-4xl",
  lg: "text-4xl md:text-5xl lg:text-6xl",
  xl: "text-4xl sm:text-5xl md:text-6xl lg:text-7xl",
  header: "text-lg leading-tight sm:text-3xl md:text-4xl lg:text-5xl",
  headerCompact: "text-base leading-tight sm:text-2xl md:text-3xl",
  sidebar: "text-[11px] sm:text-xs leading-tight tracking-[0.12em]",
  login: "text-2xl sm:text-3xl md:text-4xl leading-tight",
  topbar: "text-[15px] sm:text-lg md:text-xl leading-snug tracking-[0.06em]",
  topbarLg:
    "text-[15px] sm:text-lg md:text-2xl lg:text-3xl leading-snug tracking-[0.06em]",
};

export default function HospitalBrandName({
  name = "Aadarshini Hospital",
  className = "",
  size = "md",
  variant = "default",
  portalTheme,
  onDark = false,
  animated = false,
  as: Tag = "span",
}: HospitalBrandNameProps) {
  const { primary, secondary } = splitHospitalName(name);

  const usePortalPalette = portalTheme && !animated;
  const themeClass = usePortalPalette ? `hospital-brand--${portalTheme}` : "";
  const variantClass = usePortalPalette
    ? onDark
      ? "hospital-brand--on-dark"
      : ""
    : variant === "light"
      ? "hospital-brand--light"
      : "";

  return (
    <Tag
      className={`hospital-brand ${themeClass} ${variantClass}${
        animated ? " hospital-brand--animated" : ""
      } ${sizeClasses[size]} ${className}`}
    >
      <span className="hospital-brand-word-primary">{primary}</span>
      {secondary ? (
        <>
          {" "}
          <span className="hospital-brand-word-secondary">{secondary}</span>
        </>
      ) : null}
    </Tag>
  );
}
