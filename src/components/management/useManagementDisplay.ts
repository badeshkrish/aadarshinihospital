"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  DEFAULT_MANAGEMENT_DISPLAY,
  getFontFamily,
  loadManagementDisplaySettings,
  saveManagementDisplaySettings,
  type ManagementDisplaySettings,
  type ManagementFontStyle,
} from "@/lib/management/management-display-settings";

export interface ManagementDisplayMenuProps {
  textSizePx: number;
  textColor: string;
  fontStyle: ManagementFontStyle;
  onTextSizeChange: (px: number) => void;
  onTextColorChange: (color: string) => void;
  onFontStyleChange: (style: ManagementFontStyle) => void;
  onReset: () => void;
}

export function useManagementDisplay() {
  const [settings, setSettings] = useState<ManagementDisplaySettings>(
    DEFAULT_MANAGEMENT_DISPLAY
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSettings(loadManagementDisplaySettings());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveManagementDisplaySettings(settings);
  }, [settings, hydrated]);

  const menuProps: ManagementDisplayMenuProps = {
    textSizePx: settings.textSizePx,
    textColor: settings.textColor,
    fontStyle: settings.fontStyle,
    onTextSizeChange: (textSizePx) =>
      setSettings((prev) => ({ ...prev, textSizePx })),
    onTextColorChange: (textColor) =>
      setSettings((prev) => ({ ...prev, textColor })),
    onFontStyleChange: (fontStyle) =>
      setSettings((prev) => ({ ...prev, fontStyle })),
    onReset: () => setSettings(DEFAULT_MANAGEMENT_DISPLAY),
  };

  const portalStyle = useMemo(
    () =>
      ({
        "--mgmt-text-size": `${settings.textSizePx}px`,
        "--mgmt-text-color": settings.textColor,
        "--mgmt-font-family": getFontFamily(settings.fontStyle),
      }) as CSSProperties,
    [settings.textSizePx, settings.textColor, settings.fontStyle]
  );

  return {
    settings,
    menuProps,
    portalClassName: "management-portal",
    portalStyle,
  };
}
