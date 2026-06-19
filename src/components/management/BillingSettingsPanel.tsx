"use client";

import { useState } from "react";
import { Plus, Save, Trash2, RotateCcw, Settings2 } from "lucide-react";
import {
  DEFAULT_BILLING_SETTINGS,
  type BillingSettings,
  type ServiceFeeOption,
} from "@/lib/management/billing-settings";

interface BillingSettingsPanelProps {
  settings: BillingSettings;
  onChange: (settings: BillingSettings) => void;
  onSave: () => Promise<void>;
  saving: boolean;
  message: string;
}

function StringListEditor({
  label,
  hint,
  items,
  onChange,
  placeholder,
}: {
  label: string;
  hint?: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder: string;
}) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const value = draft.trim();
    if (!value) return;
    if (items.some((i) => i.toLowerCase() === value.toLowerCase())) {
      setDraft("");
      return;
    }
    onChange([...items, value]);
    setDraft("");
  };

  return (
    <div className="card">
      <h3 className="text-sm font-bold mb-1">{label}</h3>
      {hint && <p className="text-xs text-muted mb-3">{hint}</p>}
      <div className="flex gap-2 mb-3">
        <input
          className="input-field flex-1"
          placeholder={placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <button type="button" onClick={add} className="btn-outline text-sm shrink-0">
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-2 border border-border rounded-lg bg-slate-50">
        {items.length === 0 ? (
          <p className="text-xs text-muted">No items yet</p>
        ) : (
          items.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-full bg-white border border-border"
            >
              {item}
              <button
                type="button"
                onClick={() => onChange(items.filter((i) => i !== item))}
                className="text-accent hover:bg-red-50 rounded p-0.5"
                aria-label={`Remove ${item}`}
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </span>
          ))
        )}
      </div>
      <p className="text-[10px] text-muted mt-2">{items.length} items</p>
    </div>
  );
}

function ServiceFeesEditor({
  fees,
  onChange,
}: {
  fees: ServiceFeeOption[];
  onChange: (fees: ServiceFeeOption[]) => void;
}) {
  const [draftName, setDraftName] = useState("");
  const [draftPrice, setDraftPrice] = useState("");

  const add = () => {
    const name = draftName.trim();
    if (!name) return;
    if (fees.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
      setDraftName("");
      return;
    }
    onChange([
      ...fees,
      { name, defaultPrice: Math.max(0, parseFloat(draftPrice) || 0) },
    ]);
    setDraftName("");
    setDraftPrice("");
  };

  const updateFee = (index: number, patch: Partial<ServiceFeeOption>) => {
    const next = [...fees];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  };

  return (
    <div className="card lg:col-span-2">
      <h3 className="text-sm font-bold mb-1">Service / Procedure Fees</h3>
      <p className="text-xs text-muted mb-3">
        Quick-add fee buttons on the bill form (Doctor Fee, Dressing, Suturing,
        Nebulization, etc.)
      </p>
      <div className="flex flex-wrap gap-2 mb-3">
        <input
          className="input-field flex-1 min-w-[10rem]"
          placeholder="Fee name e.g. Doctor Fee"
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <input
          type="number"
          min={0}
          className="input-field w-28"
          placeholder="₹ Amount"
          value={draftPrice}
          onChange={(e) => setDraftPrice(e.target.value)}
        />
        <button type="button" onClick={add} className="btn-outline text-sm shrink-0">
          <Plus className="w-4 h-4" /> Add Fee
        </button>
      </div>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {fees.length === 0 ? (
          <p className="text-xs text-muted">No service fees yet</p>
        ) : (
          fees.map((fee, i) => (
            <div
              key={`${fee.name}-${i}`}
              className="flex flex-wrap items-center gap-2 p-2 border border-border rounded-lg bg-slate-50"
            >
              <input
                className="input-field flex-1 min-w-[8rem]"
                value={fee.name}
                onChange={(e) => updateFee(i, { name: e.target.value })}
              />
              <input
                type="number"
                min={0}
                className="input-field w-24"
                value={fee.defaultPrice}
                onChange={(e) =>
                  updateFee(i, {
                    defaultPrice: Math.max(0, parseFloat(e.target.value) || 0),
                  })
                }
              />
              <button
                type="button"
                onClick={() => onChange(fees.filter((_, idx) => idx !== i))}
                className="text-accent hover:bg-red-50 p-2 rounded-lg"
                aria-label={`Remove ${fee.name}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
      <p className="text-[10px] text-muted mt-2">{fees.length} fee types</p>
    </div>
  );
}

export default function BillingSettingsPanel({
  settings,
  onChange,
  onSave,
  saving,
  message,
}: BillingSettingsPanelProps) {
  const update = (patch: Partial<BillingSettings>) =>
    onChange({ ...settings, ...patch });

  return (
    <div className="max-w-6xl mx-auto w-full space-y-4">
      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-primary" />
              Billing Page Settings
            </h2>
            <p className="text-xs text-muted mt-1">
              Edit symptoms, drugs, doctor info & defaults — saved for this hospital
              billing system
            </p>
          </div>
          <div className="flex items-center gap-2">
            {message && (
              <span className="text-xs text-primary font-medium">{message}</span>
            )}
            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_BILLING_SETTINGS })}
              className="btn-outline text-sm"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="btn-primary text-sm"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <StringListEditor
          label="Patient Symptoms"
          hint="These appear as buttons when creating OP / IP / Pharmacy bills. Add more anytime."
          items={settings.symptoms}
          onChange={(symptoms) => update({ symptoms })}
          placeholder="e.g. Leg Pain, Acidity..."
        />
        <StringListEditor
          label="Common Drug / Item Names"
          hint="Quick-add buttons on the bill form for faster billing."
          items={settings.commonDrugs}
          onChange={(commonDrugs) => update({ commonDrugs })}
          placeholder="e.g. Dolo 650, Crocin..."
        />
        <StringListEditor
          label="Stock Drug Categories"
          hint="Categories shown in stock purchase form."
          items={settings.drugCategories}
          onChange={(drugCategories) => update({ drugCategories })}
          placeholder="e.g. Antacid, Capsule..."
        />
        <ServiceFeesEditor
          fees={settings.serviceFees}
          onChange={(serviceFees) => update({ serviceFees })}
        />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="card">
          <h3 className="text-sm font-bold mb-3">Doctor & Hospital</h3>
          <div className="space-y-2">
            <div>
              <label className="label">Doctor Name</label>
              <input
                className="input-field"
                value={settings.doctorName}
                onChange={(e) => update({ doctorName: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Qualification</label>
              <input
                className="input-field"
                value={settings.doctorQualification}
                onChange={(e) => update({ doctorQualification: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Specialization</label>
              <input
                className="input-field"
                value={settings.doctorSpecialization}
                onChange={(e) => update({ doctorSpecialization: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Hospital Name (on bills)</label>
              <input
                className="input-field"
                value={settings.hospitalName}
                onChange={(e) => update({ hospitalName: e.target.value })}
              />
            </div>
            <div>
              <label className="label">UPI ID (QR payments)</label>
              <input
                className="input-field"
                value={settings.upiId}
                onChange={(e) => update({ upiId: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-sm font-bold mb-3">Billing Defaults</h3>
          <div className="space-y-2">
            <div>
              <label className="label">Default GST % (new items)</label>
              <input
                type="number"
                min={0}
                max={100}
                className="input-field"
                value={settings.defaultGstPercent}
                onChange={(e) =>
                  update({
                    defaultGstPercent: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div>
              <label className="label">Bill Footer Note</label>
              <textarea
                className="input-field min-h-16"
                value={settings.billFooterNote}
                onChange={(e) => update({ billFooterNote: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Prescription Footer Note</label>
              <textarea
                className="input-field min-h-16"
                value={settings.prescriptionFooterNote}
                onChange={(e) =>
                  update({ prescriptionFooterNote: e.target.value })
                }
                placeholder="e.g. Follow up after 7 days"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
