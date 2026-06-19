"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_DASHBOARD_DISPLAY,
  loadDashboardDisplaySettings,
  saveDashboardDisplaySettings,
  type DashboardColorTheme,
  type DashboardDisplaySettings,
  type DashboardTextSize,
} from "@/lib/dashboard-display-settings";
import type { PortalTheme } from "./portal-theme";

export interface DashboardDisplayMenuProps {
  portal: PortalTheme;
  textSize: DashboardTextSize;
  colorTheme: DashboardColorTheme;
  onTextSizeChange: (size: DashboardTextSize) => void;
  onColorThemeChange: (theme: DashboardColorTheme) => void;
  onReset: () => void;
}

export function useDashboardDisplay(portal: PortalTheme) {
  const [settings, setSettings] = useState<DashboardDisplaySettings>(
    DEFAULT_DASHBOARD_DISPLAY
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSettings(loadDashboardDisplaySettings(portal));
    setHydrated(true);
  }, [portal]);

  useEffect(() => {
    if (!hydrated) return;
    saveDashboardDisplaySettings(portal, settings);
  }, [settings, hydrated, portal]);

  const displayMenuProps: DashboardDisplayMenuProps = {
    portal,
    textSize: settings.textSize,
    colorTheme: settings.colorTheme,
    onTextSizeChange: (textSize) =>
      setSettings((prev) => ({ ...prev, textSize })),
    onColorThemeChange: (colorTheme) =>
      setSettings((prev) => ({ ...prev, colorTheme })),
    onReset: () => setSettings(DEFAULT_DASHBOARD_DISPLAY),
  };

  return {
    portal,
    textSize: settings.textSize,
    colorTheme: settings.colorTheme,
    setTextSize: displayMenuProps.onTextSizeChange,
    setColorTheme: displayMenuProps.onColorThemeChange,
    reset: displayMenuProps.onReset,
    displayMenuProps,
    portalClassName: "dashboard-portal",
    portalProps: {
      "data-dash-text": settings.textSize,
      "data-dash-color": settings.colorTheme,
    },
  };
}
