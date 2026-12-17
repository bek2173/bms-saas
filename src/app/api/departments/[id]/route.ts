import { NextResponse } from "next/server";
import {
  deleteDepartment,
  deleteUser,
  getDepartmentNames,
  getDepartments,
  getUsers,
  unassignInquiriesForDepartment,
  updateDepartment,
} from "@/lib/db";
import { adminOnly } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can edit departments" },
      { status: 403 }
    );
  }
  const { id } = await params;
  const body = await request.json();

  const patch: Record<string, string> = {};
  if (typeof body.name === "string" && body.name.trim()) {
    const clean = body.name.trim();
    if (
      getDepartmentNames().some(
        (n) => n.toLowerCase() === clean.toLowerCase()
      ) &&
      getDepartments().find((d) => d.id === id)?.name !== clean
    ) {
      return NextResponse.json(
        { error: "A department with that name already exists" },
        { status: 409 }
      );
    }
    patch.name = clean;
  }
  if (typeof body.description === "string") patch.description = body.description;
  if (typeof body.lead === "string") patch.lead = body.lead;

  const updated = updateDepartment(id, patch);
  if (!updated) {
    return NextResponse.json({ error: "Department not found" }, { status: 404 });
  }
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can delete departments" },
      { status: 403 }
    );
  }
  const { id } = await params;
  const dept = getDepartments().find((d) => d.id === id);
  if (!dept) {
    return NextResponse.json({ error: "Department not found" }, { status: 404 });
  }

  // Its open inquiries go back to the unassigned queue, and its members
  // are removed (the confirmation dialog warns about this).
  unassignInquiriesForDepartment(dept.name);
  for (const u of getUsers()) {
    if (u.department === dept.name) deleteUser(u.id);
  }

  const removed = deleteDepartment(id);
  if (!removed) {
    return NextResponse.json({ error: "Department not found" }, { status: 404 });
  }
  return NextResponse.json(removed);
}
