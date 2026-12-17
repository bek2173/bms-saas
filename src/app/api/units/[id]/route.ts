import { NextResponse } from "next/server";
import { deleteUnit } from "@/lib/db";
import { adminOnly } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can delete units" },
      { status: 403 }
    );
  }
  const { id } = await params;
  const removed = deleteUnit(id);
  if (!removed) {
    return NextResponse.json({ error: "Unit not found" }, { status: 404 });
  }
  return NextResponse.json(removed);
}
