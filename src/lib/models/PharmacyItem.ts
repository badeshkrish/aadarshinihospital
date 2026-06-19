import mongoose, { Schema, type Model } from "mongoose";
import type { PharmacyItem } from "@/types";

export interface PharmacyDocument {
  itemId: string;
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

const PharmacySchema = new Schema<PharmacyDocument>(
  {
    itemId: { type: String, required: true, unique: true },
    supplierName: { type: String, default: "" },
    name: { type: String, required: true },
    category: { type: String, required: true },
    batchNo: { type: String, required: true },
    quantity: { type: Number, required: true },
    freeQuantity: { type: Number, default: 0 },
    mfgDate: { type: String, default: "" },
    expiryDate: { type: String, required: true },
    unitPrice: { type: Number, required: true },
    gst: { type: Number, required: true },
  },
  { collection: "pharmacy_items" }
);

export function docToPharmacyItem(doc: PharmacyDocument): PharmacyItem {
  return {
    id: doc.itemId,
    supplierName: doc.supplierName || "",
    name: doc.name,
    category: doc.category,
    batchNo: doc.batchNo,
    quantity: doc.quantity,
    freeQuantity: doc.freeQuantity || 0,
    mfgDate: doc.mfgDate || "",
    expiryDate: doc.expiryDate,
    unitPrice: doc.unitPrice,
    gst: doc.gst,
  };
}

export function getPharmacyModel(): Model<PharmacyDocument> {
  return (
    (mongoose.models.PharmacyItem as Model<PharmacyDocument>) ||
    mongoose.model<PharmacyDocument>("PharmacyItem", PharmacySchema)
  );
}
