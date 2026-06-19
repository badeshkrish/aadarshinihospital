import { NextResponse } from "next/server";
import { createBill, deleteBill, listBills, updateBill } from "@/lib/bill-store";
import { requireManagementSession } from "@/lib/management-auth-server";
import type { BillFormState } from "@/types";

export async function GET() {
  const authError = await requireManagementSession();
  if (authError) return authError;

  try {
    const bills = await listBills();
    return NextResponse.json(bills);
  } catch (error) {
    console.error("[bills] GET failed:", error);
    return NextResponse.json({ error: "Failed to load bills" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authError = await requireManagementSession();
  if (authError) return authError;

  try {
    const body = (await request.json()) as BillFormState;
    const bill = await createBill(body);
    return NextResponse.json(bill);
  } catch (error) {
    console.error("[bills] POST failed:", error);
    const message =
      error instanceof Error ? error.message : "Failed to create bill";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const authError = await requireManagementSession();
  if (authError) return authError;

  try {
    const body = (await request.json()) as BillFormState & { id: string };
    if (!body.id) {
      return NextResponse.json({ error: "Bill id required" }, { status: 400 });
    }
    const bill = await updateBill(body.id, body);
    if (!bill) {
      return NextResponse.json({ error: "Bill not found" }, { status: 404 });
    }
    return NextResponse.json(bill);
  } catch (error) {
    console.error("[bills] PUT failed:", error);
    const message =
      error instanceof Error ? error.message : "Failed to update bill";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authError = await requireManagementSession();
  if (authError) return authError;

  try {
    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: "Bill id required" }, { status: 400 });
    }
    const deleted = await deleteBill(id);
    if (!deleted) {
      return NextResponse.json({ error: "Bill not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[bills] DELETE failed:", error);
    const message =
      error instanceof Error ? error.message : "Failed to delete bill";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
