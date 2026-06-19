import { getPharmacyItems, savePharmacyItems, generateId } from "@/lib/data";
import { connectMongoDB, isMongoEnabled } from "@/lib/mongodb";
import { docToPharmacyItem, getPharmacyModel } from "@/lib/models/PharmacyItem";
import type { PharmacyItem } from "@/types";

function vercelWriteError(): never {
  throw new Error(
    "Cannot save pharmacy data on live site without MongoDB. Add MONGODB_URI in Vercel environment variables, then redeploy."
  );
}

export async function listPharmacyItems(): Promise<PharmacyItem[]> {
  if (isMongoEnabled()) {
    const conn = await connectMongoDB();
    if (conn) {
      const Model = getPharmacyModel();
      const docs = await Model.find().sort({ name: 1 }).lean();
      return docs.map((d) =>
        docToPharmacyItem(d as Parameters<typeof docToPharmacyItem>[0])
      );
    }
  }
  const items = await getPharmacyItems();
  return items.map((item) => ({
    ...item,
    supplierName: item.supplierName ?? "",
    freeQuantity: item.freeQuantity ?? 0,
    mfgDate: item.mfgDate ?? "",
  }));
}

export async function createPharmacyItem(
  body: Omit<PharmacyItem, "id">
): Promise<PharmacyItem> {
  const item: PharmacyItem = {
    id: generateId("med"),
    supplierName: body.supplierName || "",
    name: body.name,
    category: body.category,
    batchNo: body.batchNo,
    quantity: body.quantity,
    freeQuantity: body.freeQuantity || 0,
    mfgDate: body.mfgDate || "",
    expiryDate: body.expiryDate,
    unitPrice: body.unitPrice,
    gst: body.gst || 5,
  };

  if (isMongoEnabled()) {
    await connectMongoDB();
    const Model = getPharmacyModel();
    await Model.create({
      itemId: item.id,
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
    });
    return item;
  }

  if (process.env.VERCEL) vercelWriteError();

  const items = await listPharmacyItems();
  items.push(item);
  await savePharmacyItems(items);
  return item;
}

export async function updatePharmacyItem(
  body: PharmacyItem
): Promise<PharmacyItem | null> {
  if (isMongoEnabled()) {
    await connectMongoDB();
    const Model = getPharmacyModel();
    const doc = await Model.findOneAndUpdate(
      { itemId: body.id },
      {
        supplierName: body.supplierName,
        name: body.name,
        category: body.category,
        batchNo: body.batchNo,
        quantity: body.quantity,
        freeQuantity: body.freeQuantity,
        mfgDate: body.mfgDate,
        expiryDate: body.expiryDate,
        unitPrice: body.unitPrice,
        gst: body.gst,
      },
      { new: true }
    ).lean();
    if (!doc) return null;
    return docToPharmacyItem(doc as Parameters<typeof docToPharmacyItem>[0]);
  }

  if (process.env.VERCEL) vercelWriteError();

  const items = await listPharmacyItems();
  const index = items.findIndex((i) => i.id === body.id);
  if (index === -1) return null;
  items[index] = { ...items[index], ...body };
  await savePharmacyItems(items);
  return items[index];
}

export async function deletePharmacyItem(id: string): Promise<boolean> {
  if (isMongoEnabled()) {
    await connectMongoDB();
    const Model = getPharmacyModel();
    const result = await Model.deleteOne({ itemId: id });
    return result.deletedCount > 0;
  }

  if (process.env.VERCEL) vercelWriteError();

  const items = await listPharmacyItems();
  const filtered = items.filter((i) => i.id !== id);
  if (filtered.length === items.length) return false;
  await savePharmacyItems(filtered);
  return true;
}
