import fs from "fs/promises";
import path from "path";
import {
  DEFAULT_BILLING_SETTINGS,
  normalizeBillingSettings,
  type BillingSettings,
} from "@/lib/management/billing-settings";

const SETTINGS_FILE = path.join(process.cwd(), "data", "billing-settings.json");

export async function getBillingSettings(): Promise<BillingSettings> {
  try {
    const raw = await fs.readFile(SETTINGS_FILE, "utf-8");
    return normalizeBillingSettings(JSON.parse(raw) as Partial<BillingSettings>);
  } catch {
    return DEFAULT_BILLING_SETTINGS;
  }
}

export async function saveBillingSettings(settings: BillingSettings): Promise<void> {
  const normalized = normalizeBillingSettings(settings);
  await fs.mkdir(path.dirname(SETTINGS_FILE), { recursive: true });
  await fs.writeFile(SETTINGS_FILE, JSON.stringify(normalized, null, 2), "utf-8");
}
