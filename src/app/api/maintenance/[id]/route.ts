import { NextResponse } from "next/server";
import { deleteMaintenanceRequest } from "@/lib/db";
import { adminOnly } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can delete maintenance requests" },
      { status: 403 }
    );
  }
  const { id } = await params;
  const removed = deleteMaintenanceRequest(id);
  if (!removed) {
    return NextResponse.json(
      { error: "Maintenance request not found" },
      { status: 404 }
    );
  }
  return NextResponse.json(removed);
}
