export type ManagementFontStyle =
  | "system"
  | "geist"
  | "playfair"
  | "arial"
  | "georgia"
  | "times"
  | "verdana"
  | "tahoma"
  | "courier";

export interface ManagementDisplaySettings {
  textSizePx: number;
  textColor: string;
  fontStyle: ManagementFontStyle;
}

export const DEFAULT_MANAGEMENT_DISPLAY: ManagementDisplaySettings = {
  textSizePx: 14,
  textColor: "#1e293b",
  fontStyle: "system",
};

export const TEXT_SIZE_PRESETS = [12, 13, 14, 15, 16, 18, 20, 22] as const;

export const MIN_TEXT_SIZE = 10;
export const MAX_TEXT_SIZE = 24;

export const FONT_STYLE_OPTIONS: {
  id: ManagementFontStyle;
  label: string;
  family: string;
  sample: string;
}[] = [
  {
    id: "system",
    label: "System Default",
    family: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    sample: "Aa",
  },
  {
    id: "geist",
    label: "Modern Sans",
    family: "var(--font-geist-sans), system-ui, sans-serif",
    sample: "Aa",
  },
  {
    id: "playfair",
    label: "Elegant Serif",
    family: "var(--font-playfair), Georgia, 'Times New Roman', serif",
    sample: "Aa",
  },
  {
    id: "arial",
    label: "Arial",
    family: "Arial, Helvetica, sans-serif",
    sample: "Aa",
  },
  {
    id: "georgia",
    label: "Georgia",
    family: "Georgia, 'Times New Roman', serif",
    sample: "Aa",
  },
  {
    id: "times",
    label: "Times New Roman",
    family: "'Times New Roman', Times, serif",
    sample: "Aa",
  },
  {
    id: "verdana",
    label: "Verdana",
    family: "Verdana, Geneva, sans-serif",
    sample: "Aa",
  },
  {
    id: "tahoma",
    label: "Tahoma",
    family: "Tahoma, Geneva, sans-serif",
    sample: "Aa",
  },
  {
    id: "courier",
    label: "Courier",
    family: "'Courier New', Courier, monospace",
    sample: "Aa",
  },
];

export const TEXT_COLOR_OPTIONS: {
  id: string;
  label: string;
  color: string;
}[] = [
  { id: "slate", label: "Slate", color: "#1e293b" },
  { id: "black", label: "Black", color: "#000000" },
  { id: "navy", label: "Navy", color: "#1e3a5f" },
  { id: "brown", label: "Brown", color: "#5c4033" },
  { id: "forest", label: "Forest", color: "#14532d" },
  { id: "teal", label: "Teal", color: "#0f766e" },
  { id: "blue", label: "Blue", color: "#1d4ed8" },
  { id: "purple", label: "Purple", color: "#6d28d9" },
  { id: "maroon", label: "Maroon", color: "#7f1d1d" },
];

const STORAGE_KEY = "aadarshini-management-display";

export function getFontFamily(style: ManagementFontStyle): string {
  return (
    FONT_STYLE_OPTIONS.find((f) => f.id === style)?.family ??
    FONT_STYLE_OPTIONS[0].family
  );
}

function clampTextSize(value: number): number {
  return Math.min(MAX_TEXT_SIZE, Math.max(MIN_TEXT_SIZE, Math.round(value)));
}

function parseSettings(raw: string | null): ManagementDisplaySettings {
  if (!raw) return DEFAULT_MANAGEMENT_DISPLAY;
  try {
    const parsed = JSON.parse(raw) as Partial<ManagementDisplaySettings>;
    const fontStyle = FONT_STYLE_OPTIONS.some((f) => f.id === parsed.fontStyle)
      ? (parsed.fontStyle as ManagementFontStyle)
      : DEFAULT_MANAGEMENT_DISPLAY.fontStyle;
    const textColor =
      typeof parsed.textColor === "string" && /^#[0-9a-fA-F]{6}$/.test(parsed.textColor)
        ? parsed.textColor
        : DEFAULT_MANAGEMENT_DISPLAY.textColor;
    return {
      textSizePx: clampTextSize(
        typeof parsed.textSizePx === "number"
          ? parsed.textSizePx
          : DEFAULT_MANAGEMENT_DISPLAY.textSizePx
      ),
      textColor,
      fontStyle,
    };
  } catch {
    return DEFAULT_MANAGEMENT_DISPLAY;
  }
}

export function loadManagementDisplaySettings(): ManagementDisplaySettings {
  if (typeof window === "undefined") return DEFAULT_MANAGEMENT_DISPLAY;
  return parseSettings(localStorage.getItem(STORAGE_KEY));
}

export function saveManagementDisplaySettings(settings: ManagementDisplaySettings) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}
