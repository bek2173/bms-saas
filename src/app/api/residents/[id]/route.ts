import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { deleteResident, getResidents, updateResident } from "@/lib/db";
import { adminOnly } from "@/lib/auth";
import { removeStoredUpload, saveImage } from "@/lib/uploads";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can edit residents" },
      { status: 403 }
    );
  }
  const { id } = await params;
  const body = await request.json();

  const patch: Record<string, unknown> = {};
  if (typeof body.firstName === "string") patch.firstName = body.firstName;
  if (typeof body.lastName === "string") patch.lastName = body.lastName;
  if (typeof body.email === "string") patch.email = body.email;
  if (typeof body.phone === "string") patch.phone = body.phone;
  if (typeof body.unitId === "string") {
    // When moving to a new unit, set moveOutDate on old unit and moveInDate on new
    const current = getResidents().find((r) => r.id === id);
    if (current && current.unitId !== body.unitId && current.moveOutDate === null) {
      patch.moveOutDate = new Date().toISOString();
    }
    patch.unitId = body.unitId;
    // Set moveInDate when assigned to a new unit
    if (!patch.moveOutDate) {
      patch.moveInDate = new Date().toISOString();
      patch.moveOutDate = null;
    }
  }
  if (body.moveOutDate !== undefined) patch.moveOutDate = body.moveOutDate;
  if (body.moveInDate !== undefined) patch.moveInDate = body.moveInDate;
  if (
    body.emergencyContact &&
    typeof body.emergencyContact.name === "string" &&
    typeof body.emergencyContact.phone === "string"
  ) {
    patch.emergencyContact = {
      name: body.emergencyContact.name,
      phone: body.emergencyContact.phone,
    };
  }
  if (typeof body.photo === "string" && body.photo.startsWith("data:image/")) {
    const saved = saveImage(body.photo, `resident-${randomUUID().slice(0, 8)}`);
    if (saved) patch.photo = saved;
  } else if (body.photo === null) {
    patch.photo = null;
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json(
      { error: "No valid fields to update" },
      { status: 400 }
    );
  }

  const target = getResidents().find((r) => r.id === id);
  const updated = updateResident(id, patch);
  if (!updated) {
    return NextResponse.json({ error: "Resident not found" }, { status: 404 });
  }
  if (patch.photo !== undefined && patch.photo !== target?.photo) {
    removeStoredUpload(target?.photo);
  }
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can delete residents" },
      { status: 403 }
    );
  }
  const { id } = await params;
  const removed = deleteResident(id);
  if (!removed) {
    return NextResponse.json({ error: "Resident not found" }, { status: 404 });
  }
  removeStoredUpload(removed.photo);
  return NextResponse.json(removed);
}
