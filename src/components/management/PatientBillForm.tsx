"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Bill, BillFormState, BillItem, FeeLineItem } from "@/types";
import { defaultVisitDateTime } from "@/lib/management/billing-utils";
import { PATIENT_PREFIXES, MEAL_TIMING_OPTIONS } from "@/lib/management/constants";
import type { ServiceFeeOption } from "@/lib/management/billing-settings";

function defaultFeeItems(serviceFees: ServiceFeeOption[] = []): FeeLineItem[] {
  if (serviceFees.length) {
    return serviceFees.map((fee) => ({
      name: fee.name,
      amount: 0,
    }));
  }
  return [{ name: "", amount: 0 }];
}

export function createDefaultBillForm(
  type: BillFormState["type"] = "OP",
  defaultGst = 0,
  serviceFees: ServiceFeeOption[] = []
): BillFormState {
  const { visitDate, visitTime } = defaultVisitDateTime();
  return {
    type,
    paymentStatus: "pending",
    prefix: "Mr",
    patientId: "",
    name: "",
    age: "",
    sex: "Male",
    address: "",
    contactNo: "",
    symptoms: [],
    diagnosis: "",
    vitals: {
      bp: "",
      weight: "",
      temperature: "",
      pulse: "",
      spo2: "",
    },
    visitDate,
    visitTime,
    items: [{ name: "", quantity: 1, price: 0, gst: defaultGst, mealTiming: "" }],
    feeItems: defaultFeeItems(serviceFees),
    prescriptionNotes: "",
  };
}

function isLikelyFeeItem(item: BillItem, feeNames: Set<string>): boolean {
  if (!item.name.trim()) return false;
  const key = item.name.trim().toLowerCase();
  if (feeNames.has(key)) return true;
  return item.quantity === 1 && item.gst === 0 && !item.mealTiming;
}

function splitBillItems(
  items: BillItem[],
  serviceFees: ServiceFeeOption[]
): { medicineItems: BillItem[]; feeItems: FeeLineItem[] } {
  const feeNames = new Set(serviceFees.map((fee) => fee.name.toLowerCase()));
  const medicineItems: BillItem[] = [];
  const extractedFees: FeeLineItem[] = [];

  for (const item of items) {
    if (isLikelyFeeItem(item, feeNames)) {
      extractedFees.push({ name: item.name, amount: item.price });
    } else if (item.name.trim() || item.price || item.quantity > 1) {
      medicineItems.push({ ...item, mealTiming: item.mealTiming || "" });
    }
  }

  if (serviceFees.length) {
    const amountByName = new Map(
      extractedFees.map((fee) => [fee.name.toLowerCase(), fee.amount])
    );
    const templateFees = serviceFees.map((fee) => ({
      name: fee.name,
      amount: amountByName.get(fee.name.toLowerCase()) ?? 0,
    }));
    const templateNames = new Set(serviceFees.map((fee) => fee.name.toLowerCase()));
    const customFees = extractedFees.filter(
      (fee) => !templateNames.has(fee.name.toLowerCase())
    );
    return {
      medicineItems,
      feeItems: [...templateFees, ...customFees],
    };
  }

  return {
    medicineItems,
    feeItems: extractedFees.length ? extractedFees : defaultFeeItems(serviceFees),
  };
}

export function billToForm(
  bill: Bill,
  serviceFees: ServiceFeeOption[] = []
): BillFormState {
  const { medicineItems, feeItems } = splitBillItems(bill.items, serviceFees);
  const d = bill.patientDetails;
  if (d) {
    return {
      type: bill.type,
      paymentStatus: bill.paymentStatus,
      prefix: d.prefix,
      patientId: d.patientId,
      name: d.name,
      age: d.age,
      sex: d.sex,
      address: d.address,
      contactNo: d.contactNo,
      symptoms: d.symptoms,
      diagnosis: d.diagnosis,
      vitals: d.vitals,
      visitDate: d.visitDate,
      visitTime: d.visitTime,
      items: medicineItems.length
        ? medicineItems
        : [{ name: "", quantity: 1, price: 0, gst: 0, mealTiming: "" }],
      feeItems,
      prescriptionNotes: bill.prescriptionNotes || "",
    };
  }

  const prefixMatch = bill.patientName.match(/^(Mr|Mrs|Miss|Baby|Child|Master)\s+/);
  const prefix = (prefixMatch?.[1] as BillFormState["prefix"]) || "Mr";
  const name = prefixMatch
    ? bill.patientName.slice(prefixMatch[0].length)
    : bill.patientName;

  return {
    ...createDefaultBillForm(bill.type, 0, serviceFees),
    patientId: bill.patientId,
    prefix,
    name,
    items: medicineItems.length
      ? medicineItems
      : [{ name: "", quantity: 1, price: 0, gst: 0, mealTiming: "" }],
    feeItems,
    paymentStatus: bill.paymentStatus,
    prescriptionNotes: bill.prescriptionNotes || "",
  };
}

interface PatientBillFormProps {
  title: string;
  form: BillFormState;
  editingId?: string | null;
  symptomOptions: string[];
  commonDrugs?: string[];
  serviceFees?: ServiceFeeOption[];
  defaultGstPercent?: number;
  onChange: (form: BillFormState) => void;
  onSubmit: () => void;
  onCancel?: () => void;
}

export default function PatientBillForm({
  title,
  form,
  editingId,
  symptomOptions,
  commonDrugs = [],
  serviceFees = [],
  defaultGstPercent = 0,
  onChange,
  onSubmit,
  onCancel,
}: PatientBillFormProps) {
  const [customSymptom, setCustomSymptom] = useState("");
  const feeItems = form.feeItems?.length
    ? form.feeItems
    : [{ name: "", amount: 0 }];

  const addCustomSymptom = () => {
    const value = customSymptom.trim();
    if (!value) return;
    if (!form.symptoms.includes(value)) {
      onChange({ ...form, symptoms: [...form.symptoms, value] });
    }
    setCustomSymptom("");
  };

  const addDrugItem = (drugName: string) => {
    addBillItem(drugName, 0);
  };

  const addBillItem = (name: string, price: number) => {
    const emptyIdx = form.items.findIndex((i) => !i.name.trim());
    if (emptyIdx >= 0) {
      const items = [...form.items];
      items[emptyIdx] = { ...items[emptyIdx], name, price };
      onChange({ ...form, items });
    } else {
      onChange({
        ...form,
        items: [
          ...form.items,
          {
            name,
            quantity: 1,
            price,
            gst: defaultGstPercent,
            mealTiming: "",
          },
        ],
      });
    }
  };

  const toggleSymptom = (symptom: string) => {
    const symptoms = form.symptoms.includes(symptom)
      ? form.symptoms.filter((s) => s !== symptom)
      : [...form.symptoms, symptom];
    onChange({ ...form, symptoms });
  };

  const removeBillItem = (index: number) => {
    if (form.items.length <= 1) {
      onChange({
        ...form,
        items: [{ name: "", quantity: 1, price: 0, gst: defaultGstPercent, mealTiming: "" }],
      });
      return;
    }
    onChange({ ...form, items: form.items.filter((_, i) => i !== index) });
  };

  const updateFeeItem = (index: number, patch: Partial<FeeLineItem>) => {
    const next = [...feeItems];
    next[index] = { ...next[index], ...patch };
    onChange({ ...form, feeItems: next });
  };

  const removeFeeItem = (index: number) => {
    if (feeItems.length <= 1) {
      onChange({ ...form, feeItems: [{ name: "", amount: 0 }] });
      return;
    }
    onChange({ ...form, feeItems: feeItems.filter((_, i) => i !== index) });
  };

  const addEmptyFee = () => {
    onChange({
      ...form,
      feeItems: [...feeItems, { name: "", amount: 0 }],
    });
  };

  const addPresetFee = (fee: ServiceFeeOption) => {
    const exists = feeItems.some(
      (item) => item.name.toLowerCase() === fee.name.toLowerCase()
    );
    if (exists) return;

    const emptyIdx = feeItems.findIndex((item) => !item.name.trim());
    if (emptyIdx >= 0) {
      const next = [...feeItems];
      next[emptyIdx] = { name: fee.name, amount: 0 };
      onChange({ ...form, feeItems: next });
      return;
    }

    onChange({
      ...form,
      feeItems: [...feeItems, { name: fee.name, amount: 0 }],
    });
  };

  return (
    <div className="card mgmt-form-card">
      <h2 className="text-sm font-bold mb-2">{title}</h2>
      <div className="space-y-2 mgmt-form-scroll">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5">
          <div>
            <label className="label">Patient ID</label>
            <input
              className="input-field"
              placeholder="Auto-assigned if empty"
              value={form.patientId}
              onChange={(e) => onChange({ ...form, patientId: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Title</label>
            <select
              className="input-field"
              value={form.prefix}
              onChange={(e) =>
                onChange({
                  ...form,
                  prefix: e.target.value as BillFormState["prefix"],
                })
              }
            >
              {PATIENT_PREFIXES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Patient Name</label>
            <input
              className="input-field"
              value={form.name}
              onChange={(e) => onChange({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Age</label>
            <input
              className="input-field"
              value={form.age}
              onChange={(e) => onChange({ ...form, age: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Sex</label>
            <select
              className="input-field"
              value={form.sex}
              onChange={(e) =>
                onChange({
                  ...form,
                  sex: e.target.value as BillFormState["sex"],
                })
              }
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="label">Contact No</label>
            <input
              className="input-field"
              value={form.contactNo}
              onChange={(e) => onChange({ ...form, contactNo: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="label">Address</label>
          <textarea
            className="input-field min-h-12"
            value={form.address}
            onChange={(e) => onChange({ ...form, address: e.target.value })}
          />
        </div>

        <div>
          <label className="label">Symptoms (select multiple)</label>
          <div className="flex flex-wrap gap-1 p-1.5 border border-border rounded-md bg-slate-50 max-h-28 overflow-y-auto">
            {symptomOptions.map((symptom) => (
              <button
                key={symptom}
                type="button"
                onClick={() => toggleSymptom(symptom)}
                className={`text-[11px] px-2 py-1 rounded-full border transition-colors touch-manipulation ${
                  form.symptoms.includes(symptom)
                    ? "bg-secondary text-white border-secondary"
                    : "bg-white border-border hover:border-secondary"
                }`}
              >
                {symptom}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5 mt-1.5">
            <input
              className="input-field flex-1"
              placeholder="Add other symptom for this patient..."
              value={customSymptom}
              onChange={(e) => setCustomSymptom(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomSymptom();
                }
              }}
            />
            <button
              type="button"
              onClick={addCustomSymptom}
              className="btn-outline text-xs shrink-0 px-2"
            >
              Add
            </button>
          </div>
          {form.symptoms.length > 0 && (
            <p className="text-[11px] text-muted mt-1.5">
              Selected: {form.symptoms.join(", ")}
            </p>
          )}
        </div>

        <div>
          <label className="label">Diagnosis</label>
          <input
            className="input-field"
            value={form.diagnosis}
            onChange={(e) => onChange({ ...form, diagnosis: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5">
          <div>
            <label className="label">BP (mmHg)</label>
            <input
              className="input-field"
              placeholder="120/80"
              value={form.vitals.bp}
              onChange={(e) =>
                onChange({
                  ...form,
                  vitals: { ...form.vitals, bp: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className="label">Weight (Kg)</label>
            <input
              className="input-field"
              value={form.vitals.weight}
              onChange={(e) =>
                onChange({
                  ...form,
                  vitals: { ...form.vitals, weight: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className="label">Temp (°F)</label>
            <input
              className="input-field"
              value={form.vitals.temperature}
              onChange={(e) =>
                onChange({
                  ...form,
                  vitals: { ...form.vitals, temperature: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className="label">Pulse (bpm)</label>
            <input
              className="input-field"
              value={form.vitals.pulse}
              onChange={(e) =>
                onChange({
                  ...form,
                  vitals: { ...form.vitals, pulse: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className="label">SpO2 (%)</label>
            <input
              className="input-field"
              value={form.vitals.spo2}
              onChange={(e) =>
                onChange({
                  ...form,
                  vitals: { ...form.vitals, spo2: e.target.value },
                })
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              className="input-field"
              value={form.visitDate}
              onChange={(e) => onChange({ ...form, visitDate: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Time</label>
            <input
              type="time"
              className="input-field"
              value={form.visitTime}
              onChange={(e) => onChange({ ...form, visitTime: e.target.value })}
            />
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-xs mb-1">Bill / Medicine Items</h3>
          {commonDrugs.length > 0 && (
            <div className="mb-1.5">
              <p className="text-[10px] text-muted mb-1">Quick add drug:</p>
              <div className="flex flex-wrap gap-1">
                {commonDrugs.map((drug) => (
                  <button
                    key={drug}
                    type="button"
                    onClick={() => addDrugItem(drug)}
                    className="text-[11px] px-2 py-0.5 rounded-full border border-primary/30 text-primary hover:bg-primary-light"
                  >
                    + {drug}
                  </button>
                ))}
              </div>
            </div>
          )}
          {form.items.map((item, i) => (
            <div
              key={i}
              className="mb-1.5 rounded-md border border-border bg-slate-50/80 p-1.5 sm:p-0 sm:bg-transparent sm:border-0 sm:rounded-none"
            >
              <div className="flex justify-between items-center mb-1 sm:hidden">
                <p className="text-[11px] font-semibold text-muted">Item {i + 1}</p>
                <button
                  type="button"
                  onClick={() => removeBillItem(i)}
                  className="btn-outline text-xs px-2 py-1 text-red-600 border-red-200 hover:bg-red-50"
                  aria-label={`Remove item ${i + 1}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_3.5rem_3.5rem_3.5rem_auto] gap-1.5 items-center">
                <input
                  className="input-field"
                  placeholder="Item / Drug name"
                  value={item.name}
                  onChange={(e) => {
                    const items = [...form.items];
                    items[i] = { ...items[i], name: e.target.value };
                    onChange({ ...form, items });
                  }}
                />
                <select
                  className="input-field"
                  value={item.mealTiming || ""}
                  onChange={(e) => {
                    const items = [...form.items];
                    items[i] = {
                      ...items[i],
                      mealTiming: e.target.value as BillFormState["items"][0]["mealTiming"],
                    };
                    onChange({ ...form, items });
                  }}
                >
                  {MEAL_TIMING_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  className="input-field"
                  placeholder="Qty"
                  value={item.quantity}
                  onChange={(e) => {
                    const items = [...form.items];
                    items[i] = {
                      ...items[i],
                      quantity: parseInt(e.target.value) || 0,
                    };
                    onChange({ ...form, items });
                  }}
                />
                <input
                  type="number"
                  className="input-field"
                  placeholder="Price"
                  value={item.price}
                  onChange={(e) => {
                    const items = [...form.items];
                    items[i] = {
                      ...items[i],
                      price: parseFloat(e.target.value) || 0,
                    };
                    onChange({ ...form, items });
                  }}
                />
                <input
                  type="number"
                  className="input-field"
                  placeholder="GST %"
                  value={item.gst}
                  onChange={(e) => {
                    const items = [...form.items];
                    items[i] = {
                      ...items[i],
                      gst: parseFloat(e.target.value) || 0,
                    };
                    onChange({ ...form, items });
                  }}
                />
                <button
                  type="button"
                  onClick={() => removeBillItem(i)}
                  className="btn-outline text-xs px-2 py-1 justify-center text-red-600 border-red-200 hover:bg-red-50 hidden sm:inline-flex sm:min-w-9"
                  aria-label={`Remove item ${i + 1}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChange({
                ...form,
                items: [
                  ...form.items,
                  { name: "", quantity: 1, price: 0, gst: defaultGstPercent, mealTiming: "" },
                ],
              })
            }
            className="btn-outline text-xs px-2 py-1"
          >
            + Add Item
          </button>
        </div>

        <div>
          <label className="label">Prescription Notes</label>
          <textarea
            className="input-field min-h-16"
            placeholder="Dosage, frequency, advice..."
            value={form.prescriptionNotes}
            onChange={(e) =>
              onChange({ ...form, prescriptionNotes: e.target.value })
            }
          />
        </div>

        <div>
          <h3 className="font-semibold text-xs mb-1">Service Fees</h3>
          <p className="text-[10px] text-muted mb-1.5">
            Edit fee name and amount, or add more services
          </p>
          {serviceFees.length > 0 && (
            <div className="mb-1.5">
              <p className="text-[10px] text-muted mb-1">Quick add fee:</p>
              <div className="flex flex-wrap gap-1">
                {serviceFees.map((fee) => (
                  <button
                    key={fee.name}
                    type="button"
                    onClick={() => addPresetFee(fee)}
                    className="text-[11px] px-2 py-0.5 rounded-full border border-teal-400/50 text-teal-700 bg-teal-50 hover:bg-teal-100"
                  >
                    + {fee.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          {feeItems.map((fee, i) => (
            <div
              key={i}
              className="mb-1.5 grid grid-cols-1 sm:grid-cols-[1fr_7rem_auto] gap-1.5 items-center"
            >
              <input
                className="input-field"
                placeholder="Fee name (e.g. Doctor Fee)"
                value={fee.name}
                onChange={(e) => updateFeeItem(i, { name: e.target.value })}
              />
              <input
                type="number"
                className="input-field"
                placeholder="Amount"
                min={0}
                value={fee.amount || ""}
                onChange={(e) =>
                  updateFeeItem(i, {
                    amount:
                      e.target.value === "" ? 0 : parseFloat(e.target.value) || 0,
                  })
                }
              />
              <button
                type="button"
                onClick={() => removeFeeItem(i)}
                className="btn-outline text-xs px-2 py-1 justify-center text-red-600 border-red-200 hover:bg-red-50 sm:min-w-9"
                aria-label={`Remove fee ${i + 1}`}
              >
                <Trash2 className="w-3.5 h-3.5 sm:hidden" />
                <span className="hidden sm:inline">Delete</span>
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addEmptyFee}
            className="btn-outline text-xs px-2 py-1 inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Fee
          </button>
        </div>

        <div>
          <label className="label">Payment Status</label>
          <select
            className="input-field"
            value={form.paymentStatus}
            onChange={(e) =>
              onChange({
                ...form,
                paymentStatus: e.target.value as BillFormState["paymentStatus"],
              })
            }
          >
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onSubmit}
          className="btn-secondary w-full justify-center min-h-9 touch-manipulation"
        >
          {editingId ? "Update Bill" : "Generate Bill with UPI QR Code"}
        </button>
        {editingId && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="btn-outline w-full justify-center min-h-9 touch-manipulation"
          >
            Cancel Edit
          </button>
        )}
      </div>
    </div>
  );
}
