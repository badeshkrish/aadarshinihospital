import { NextResponse } from "next/server";
import {
  createPharmacyItem,
  deletePharmacyItem,
  listPharmacyItems,
  updatePharmacyItem,
} from "@/lib/pharmacy-store";
import { requireManagementSession } from "@/lib/management-auth-server";

export async function GET() {
  const authError = await requireManagementSession();
  if (authError) return authError;

  try {
    const items = await listPharmacyItems();
    return NextResponse.json(items);
  } catch (error) {
    console.error("[pharmacy] GET failed:", error);
    return NextResponse.json({ error: "Failed to load pharmacy stock" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authError = await requireManagementSession();
  if (authError) return authError;

  try {
    const body = await request.json();
    const item = await createPharmacyItem({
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
    });
    return NextResponse.json(item);
  } catch (error) {
    console.error("[pharmacy] POST failed:", error);
    const message =
      error instanceof Error ? error.message : "Failed to add medicine";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const authError = await requireManagementSession();
  if (authError) return authError;

  try {
    const body = await request.json();
    const item = await updatePharmacyItem(body);
    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    return NextResponse.json(item);
  } catch (error) {
    console.error("[pharmacy] PUT failed:", error);
    const message =
      error instanceof Error ? error.message : "Failed to update medicine";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authError = await requireManagementSession();
  if (authError) return authError;

  try {
    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: "Item id required" }, { status: 400 });
    }
    const deleted = await deletePharmacyItem(id);
    if (!deleted) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[pharmacy] DELETE failed:", error);
    const message =
      error instanceof Error ? error.message : "Failed to delete medicine";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
