import { Plus, Pencil, Trash2, Printer, Download } from "lucide-react";
import type { PharmacyItem } from "@/types";
import { DRUG_CATEGORIES } from "@/lib/management/constants";
import { downloadStockPdf, printStockBill } from "@/lib/management/document-export";

export interface StockFormState {
  supplierName: string;
  name: string;
  category: string;
  batchNo: string;
  quantity: number;
  freeQuantity: number;
  mfgDate: string;
  expiryDate: string;
  unitPrice: number;
  gst: number;
}

export function createDefaultStockForm(): StockFormState {
  return {
    supplierName: "",
    name: "",
    category: "Antibiotic",
    batchNo: "",
    quantity: 0,
    freeQuantity: 0,
    mfgDate: "",
    expiryDate: "",
    unitPrice: 0,
    gst: 5,
  };
}

export function stockItemToForm(item: PharmacyItem): StockFormState {
  return {
    supplierName: item.supplierName,
    name: item.name,
    category: item.category,
    batchNo: item.batchNo,
    quantity: item.quantity,
    freeQuantity: item.freeQuantity,
    mfgDate: item.mfgDate,
    expiryDate: item.expiryDate,
    unitPrice: item.unitPrice,
    gst: item.gst,
  };
}

interface StockPurchaseFormProps {
  form: StockFormState;
  pharmacy: PharmacyItem[];
  drugCategories?: string[];
  editingId?: string | null;
  onChange: (form: StockFormState) => void;
  onSubmit: () => void;
  onCancel?: () => void;
  onEdit: (item: PharmacyItem) => void;
  onDelete: (id: string) => void;
}

export default function StockPurchaseForm({
  form,
  pharmacy,
  drugCategories = DRUG_CATEGORIES,
  editingId,
  onChange,
  onSubmit,
  onCancel,
  onEdit,
  onDelete,
}: StockPurchaseFormProps) {
  return (
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="card lg:col-span-1">
        <h2 className="text-base font-bold mb-3">
          {editingId ? "Edit Stock Entry" : "Stock Purchase Entry"}
        </h2>
        <div className="space-y-3">
          <div>
            <label className="label">Dealer / Pharmacy Name</label>
            <input
              className="input-field"
              value={form.supplierName}
              onChange={(e) => onChange({ ...form, supplierName: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Drug Name</label>
            <input
              className="input-field"
              value={form.name}
              onChange={(e) => onChange({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Category</label>
            <select
              className="input-field"
              value={form.category}
              onChange={(e) => onChange({ ...form, category: e.target.value })}
            >
              {drugCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Batch No</label>
            <input
              className="input-field"
              value={form.batchNo}
              onChange={(e) => onChange({ ...form, batchNo: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label">Quantity</label>
              <input
                type="number"
                className="input-field"
                value={form.quantity}
                onChange={(e) =>
                  onChange({ ...form, quantity: parseInt(e.target.value) || 0 })
                }
              />
            </div>
            <div>
              <label className="label">Free Drugs</label>
              <input
                type="number"
                className="input-field"
                value={form.freeQuantity}
                onChange={(e) =>
                  onChange({
                    ...form,
                    freeQuantity: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label">Mfg Date</label>
              <input
                type="date"
                className="input-field"
                value={form.mfgDate}
                onChange={(e) => onChange({ ...form, mfgDate: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Expiry Date</label>
              <input
                type="date"
                className="input-field"
                value={form.expiryDate}
                onChange={(e) => onChange({ ...form, expiryDate: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label">Price (₹)</label>
              <input
                type="number"
                className="input-field"
                value={form.unitPrice}
                onChange={(e) =>
                  onChange({
                    ...form,
                    unitPrice: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div>
              <label className="label">GST %</label>
              <input
                type="number"
                className="input-field"
                value={form.gst}
                onChange={(e) =>
                  onChange({ ...form, gst: parseFloat(e.target.value) || 0 })
                }
              />
            </div>
          </div>
          <button
            type="button"
            onClick={onSubmit}
            className="btn-secondary w-full justify-center min-h-11"
          >
            <Plus className="w-4 h-4" />
            {editingId ? "Update Stock" : "Add to Stock"}
          </button>
          {editingId && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn-outline w-full justify-center min-h-11"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </div>

      <div className="card lg:col-span-2">
        <h2 className="text-base font-bold mb-3">Pharmacy Stock</h2>

        {/* Mobile cards */}
        <div className="md:hidden space-y-3 mb-4">
          {pharmacy.length === 0 ? (
            <p className="text-muted text-sm text-center py-8">No stock entries yet</p>
          ) : (
            pharmacy.map((item) => (
              <div key={item.id} className="border rounded-xl p-3 bg-white shadow-sm">
                <div className="flex justify-between gap-2 mb-2">
                  <p className="font-bold text-sm">{item.name}</p>
                  <p className="font-bold text-primary">₹{item.unitPrice}</p>
                </div>
                <p className="text-xs text-muted">{item.supplierName || "—"} · {item.category}</p>
                <p className="text-xs text-muted mt-1">
                  Batch {item.batchNo} · Qty {item.quantity} · Free {item.freeQuantity || 0}
                </p>
                <p className="text-xs text-muted">Exp: {item.expiryDate}</p>
                <div className="flex flex-wrap gap-2 mt-3 pt-2 border-t">
                  <button
                    type="button"
                    onClick={() => printStockBill(item)}
                    className="flex items-center gap-1 text-sm px-3 py-2.5 rounded-lg bg-slate-100 touch-manipulation min-h-11"
                  >
                    <Printer className="w-4 h-4" /> Print
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadStockPdf(item)}
                    className="flex items-center gap-1 text-sm px-3 py-2.5 rounded-lg text-primary bg-teal-50 touch-manipulation min-h-11"
                  >
                    <Download className="w-4 h-4" /> PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    className="flex items-center gap-1 text-sm px-3 py-2.5 rounded-lg text-primary touch-manipulation min-h-11"
                  >
                    <Pencil className="w-4 h-4" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    className="flex items-center gap-1 text-sm px-3 py-2.5 rounded-lg text-accent touch-manipulation min-h-11"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="overflow-x-auto hidden md:block">
          <table className="w-full text-sm min-w-[720px]">
            <thead>
              <tr className="border-b text-left bg-slate-50">
                <th className="py-2 px-2">Dealer</th>
                <th className="py-2 px-2">Drug</th>
                <th className="py-2 px-2">Category</th>
                <th className="py-2 px-2">Batch</th>
                <th className="py-2 px-2">Qty</th>
                <th className="py-2 px-2">Free</th>
                <th className="py-2 px-2">Mfg</th>
                <th className="py-2 px-2">Expiry</th>
                <th className="py-2 px-2">Price</th>
                <th className="py-2 px-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pharmacy.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-muted">
                    No stock entries yet
                  </td>
                </tr>
              ) : (
                pharmacy.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-slate-50">
                    <td className="py-2 px-2">{item.supplierName || "—"}</td>
                    <td className="py-2 px-2 font-medium">{item.name}</td>
                    <td className="py-2 px-2">{item.category}</td>
                    <td className="py-2 px-2">{item.batchNo}</td>
                    <td className="py-2 px-2">{item.quantity}</td>
                    <td className="py-2 px-2">{item.freeQuantity || 0}</td>
                    <td className="py-2 px-2">{item.mfgDate || "—"}</td>
                    <td className="py-2 px-2">{item.expiryDate}</td>
                    <td className="py-2 px-2">₹{item.unitPrice}</td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => printStockBill(item)}
                          className="p-2 rounded-lg text-secondary hover:bg-blue-50"
                          title="Print stock bill"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadStockPdf(item)}
                          className="p-2 rounded-lg text-primary hover:bg-teal-50"
                          title="Download PDF"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(item)}
                          className="p-2 rounded-lg text-primary hover:bg-blue-50"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item.id)}
                          className="p-2 rounded-lg text-accent hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
