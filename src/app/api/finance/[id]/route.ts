import { NextResponse } from "next/server";
import { deleteFinanceRecord } from "@/lib/db";
import { adminOnly } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can delete finance records" },
      { status: 403 }
    );
  }
  const { id } = await params;
  const removed = deleteFinanceRecord(id);
  if (!removed) {
    return NextResponse.json(
      { error: "No finance record for that month" },
      { status: 404 }
    );
  }
  return NextResponse.json(removed);
}
