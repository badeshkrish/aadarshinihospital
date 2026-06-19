import type { PortalTheme } from "@/components/dashboard/portal-theme";

export type DashboardTextSize = "sm" | "md" | "lg" | "xl";
export type DashboardColorTheme =
  | "default"
  | "slate"
  | "ocean"
  | "forest"
  | "violet"
  | "warm";

export interface DashboardDisplaySettings {
  textSize: DashboardTextSize;
  colorTheme: DashboardColorTheme;
}

export const DEFAULT_DASHBOARD_DISPLAY: DashboardDisplaySettings = {
  textSize: "sm",
  colorTheme: "default",
};

const LEGACY_STORAGE_KEY = "aadarshini-dashboard-display";

export const PORTAL_DISPLAY_LABELS: Record<PortalTheme, string> = {
  admin: "Website Admin",
  management: "Billing Management",
  editor: "Website Editor",
};

export const PORTAL_SETTINGS_BUTTON_LABELS: Record<PortalTheme, string> = {
  admin: "Admin Settings",
  management: "Display Settings",
  editor: "Editor Settings",
};

export const TEXT_SIZE_OPTIONS: {
  id: DashboardTextSize;
  label: string;
  hint: string;
}[] = [
  { id: "sm", label: "Small", hint: "Compact text" },
  { id: "md", label: "Medium", hint: "Default size" },
  { id: "lg", label: "Large", hint: "Easier to read" },
  { id: "xl", label: "Extra Large", hint: "Maximum size" },
];

export const COLOR_THEME_OPTIONS: {
  id: DashboardColorTheme;
  label: string;
  swatch: string;
}[] = [
  { id: "default", label: "Default", swatch: "#0d9488" },
  { id: "slate", label: "Slate", swatch: "#475569" },
  { id: "ocean", label: "Ocean", swatch: "#0284c7" },
  { id: "forest", label: "Forest", swatch: "#059669" },
  { id: "violet", label: "Violet", swatch: "#7c3aed" },
  { id: "warm", label: "Warm", swatch: "#ea580c" },
];

function storageKey(portal: PortalTheme): string {
  return `aadarshini-dashboard-display-${portal}`;
}

function parseSettings(raw: string | null): DashboardDisplaySettings {
  if (!raw) return DEFAULT_DASHBOARD_DISPLAY;
  try {
    const parsed = JSON.parse(raw) as Partial<DashboardDisplaySettings>;
    const textSize = TEXT_SIZE_OPTIONS.some((o) => o.id === parsed.textSize)
      ? (parsed.textSize as DashboardTextSize)
      : DEFAULT_DASHBOARD_DISPLAY.textSize;
    const colorTheme = COLOR_THEME_OPTIONS.some((o) => o.id === parsed.colorTheme)
      ? (parsed.colorTheme as DashboardColorTheme)
      : DEFAULT_DASHBOARD_DISPLAY.colorTheme;
    return { textSize, colorTheme };
  } catch {
    return DEFAULT_DASHBOARD_DISPLAY;
  }
}

export function loadDashboardDisplaySettings(
  portal: PortalTheme
): DashboardDisplaySettings {
  if (typeof window === "undefined") return DEFAULT_DASHBOARD_DISPLAY;

  const key = storageKey(portal);
  const saved = localStorage.getItem(key);
  if (saved) return parseSettings(saved);

  const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
  if (legacy) {
    const settings = parseSettings(legacy);
    saveDashboardDisplaySettings(portal, settings);
    return settings;
  }

  return DEFAULT_DASHBOARD_DISPLAY;
}

export function saveDashboardDisplaySettings(
  portal: PortalTheme,
  settings: DashboardDisplaySettings
) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(storageKey(portal), JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}
