"use client";

import { Eye, Pencil, Search, Trash2, X } from "lucide-react";
import type { Bill } from "@/types";
import {
  BILL_SEARCH_FIELD_OPTIONS,
  DEFAULT_BILL_SEARCH,
  MONTH_OPTIONS,
  parseBillVisitDate,
  type BillSearchFilters,
} from "@/lib/management/bill-search";

interface BillSearchPanelProps {
  filters: BillSearchFilters;
  onChange: (filters: BillSearchFilters) => void;
  results: Bill[];
  onView: (bill: Bill) => void;
  onEdit: (bill: Bill) => void;
  onDelete: (id: string) => void;
}

function formatBillDate(bill: Bill): string {
  const d = parseBillVisitDate(bill);
  if (!d) return bill.visitDateTime || bill.createdAt || "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function BillSearchPanel({
  filters,
  onChange,
  results,
  onView,
  onEdit,
  onDelete,
}: BillSearchPanelProps) {
  const update = (patch: Partial<BillSearchFilters>) =>
    onChange({ ...filters, ...patch });

  const clearAll = () => onChange({ ...DEFAULT_BILL_SEARCH });

  return (
    <div className="max-w-6xl mx-auto w-full space-y-4">
      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Search className="w-4 h-4 text-primary" />
            Search Bills
          </h2>
          <button
            type="button"
            onClick={clearAll}
            className="text-xs text-muted hover:text-foreground flex items-center gap-1 px-2 py-1 rounded border border-border"
          >
            <X className="w-3.5 h-3.5" /> Clear
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <div>
            <label className="label">Search By</label>
            <select
              className="input-field"
              value={filters.field}
              onChange={(e) =>
                update({ field: e.target.value as BillSearchFilters["field"] })
              }
            >
              {BILL_SEARCH_FIELD_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="label">Search Text</label>
            <input
              className="input-field"
              placeholder="e.g. AH0001, Rajesh, Paracetamol..."
              value={filters.query}
              onChange={(e) => update({ query: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Match Type</label>
            <select
              className="input-field"
              value={filters.matchMode}
              onChange={(e) =>
                update({
                  matchMode: e.target.value as BillSearchFilters["matchMode"],
                })
              }
            >
              <option value="contains">Contains (Like)</option>
              <option value="exact">Exact Match</option>
            </select>
          </div>

          <div>
            <label className="label">Patient ID</label>
            <input
              className="input-field"
              placeholder="AH0001"
              value={filters.field === "patientId" ? filters.query : ""}
              onChange={(e) =>
                update({ field: "patientId", query: e.target.value })
              }
            />
          </div>

          <div>
            <label className="label">Patient Name</label>
            <input
              className="input-field"
              placeholder="Patient name"
              value={filters.field === "name" ? filters.query : ""}
              onChange={(e) => update({ field: "name", query: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Age</label>
            <input
              className="input-field"
              placeholder="e.g. 45"
              value={filters.field === "age" ? filters.query : ""}
              onChange={(e) => update({ field: "age", query: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Drug / Item Name</label>
            <input
              className="input-field"
              placeholder="e.g. Paracetamol"
              value={filters.field === "drugName" ? filters.query : ""}
              onChange={(e) =>
                update({ field: "drugName", query: e.target.value })
              }
            />
          </div>

          <div>
            <label className="label">Date</label>
            <input
              type="date"
              className="input-field"
              value={filters.date}
              onChange={(e) => update({ date: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Month</label>
            <select
              className="input-field"
              value={filters.month}
              onChange={(e) => update({ month: e.target.value })}
            >
              {MONTH_OPTIONS.map((m) => (
                <option key={m.value || "any"} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Year</label>
            <input
              type="number"
              className="input-field"
              placeholder="e.g. 2026"
              min={2000}
              max={2100}
              value={filters.year}
              onChange={(e) => update({ year: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Bill Type</label>
            <select
              className="input-field"
              value={filters.billType}
              onChange={(e) =>
                update({
                  billType: e.target.value as BillSearchFilters["billType"],
                })
              }
            >
              <option value="all">All Types</option>
              <option value="OP">OP Billing</option>
              <option value="IP">IP Billing</option>
              <option value="Pharmacy">Pharmacy Billing</option>
            </select>
          </div>
        </div>

        <p className="text-xs text-muted mt-3">
          {results.length} bill{results.length === 1 ? "" : "s"} found · Use{" "}
          <strong>Contains</strong> for partial match or <strong>Exact</strong> for
          full match
        </p>
      </div>

      <div className="card table-scroll md:overflow-visible">
        <h3 className="text-sm font-bold mb-3">Search Results</h3>

        {results.length === 0 ? (
          <p className="text-muted text-sm text-center py-10">
            No bills match your search. Try different filters.
          </p>
        ) : (
          <>
            <table className="w-full text-sm min-w-[880px] hidden md:table">
              <thead>
                <tr className="border-b text-left bg-slate-50">
                  <th className="py-2 px-2">Bill No</th>
                  <th className="py-2 px-2">Patient ID</th>
                  <th className="py-2 px-2">Name</th>
                  <th className="py-2 px-2">Age</th>
                  <th className="py-2 px-2">Type</th>
                  <th className="py-2 px-2">Drugs / Items</th>
                  <th className="py-2 px-2">Date</th>
                  <th className="py-2 px-2">Total</th>
                  <th className="py-2 px-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {results.map((bill) => (
                  <tr key={bill.id} className="border-b hover:bg-slate-50">
                    <td className="py-2 px-2 font-medium">{bill.billNumber}</td>
                    <td className="py-2 px-2">
                      {bill.patientId || bill.patientDetails?.patientId || "—"}
                    </td>
                    <td className="py-2 px-2">{bill.patientName}</td>
                    <td className="py-2 px-2">
                      {bill.patientDetails?.age || "—"}
                    </td>
                    <td className="py-2 px-2">{bill.type}</td>
                    <td className="py-2 px-2 max-w-[12rem] truncate">
                      {bill.items.map((i) => i.name).filter(Boolean).join(", ") ||
                        "—"}
                    </td>
                    <td className="py-2 px-2">{formatBillDate(bill)}</td>
                    <td className="py-2 px-2 font-bold text-primary">
                      ₹{bill.total}
                    </td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onView(bill)}
                          className="p-1.5 rounded-lg hover:bg-slate-100"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(bill)}
                          className="p-1.5 rounded-lg text-primary hover:bg-blue-50"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(bill.id)}
                          className="p-1.5 rounded-lg text-accent hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="md:hidden space-y-3">
              {results.map((bill) => (
                <div
                  key={bill.id}
                  className="border rounded-lg p-3 hover:border-secondary transition-colors"
                >
                  <div className="flex justify-between gap-2">
                    <span className="font-bold">{bill.billNumber}</span>
                    <span className="text-primary font-bold">₹{bill.total}</span>
                  </div>
                  <p className="text-sm mt-1">
                    {bill.patientId || bill.patientDetails?.patientId} ·{" "}
                    {bill.patientName}
                    {bill.patientDetails?.age
                      ? ` · Age ${bill.patientDetails.age}`
                      : ""}
                  </p>
                  <p className="text-xs text-muted">
                    {bill.type} · {formatBillDate(bill)}
                  </p>
                  {bill.items.length > 0 && (
                    <p className="text-xs text-muted mt-1 truncate">
                      Items:{" "}
                      {bill.items.map((i) => i.name).filter(Boolean).join(", ")}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 mt-3 pt-2 border-t">
                    <button
                      type="button"
                      onClick={() => onView(bill)}
                      className="flex-1 btn-outline justify-center text-sm"
                    >
                      <Eye className="w-4 h-4" /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(bill)}
                      className="flex-1 btn-outline justify-center text-sm"
                    >
                      <Pencil className="w-4 h-4" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(bill.id)}
                      className="px-3 py-2 rounded-lg text-accent border border-accent/30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
