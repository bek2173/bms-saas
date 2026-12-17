import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { addResident, getResidents, updateResidentBalance } from "@/lib/db";
import { adminOnly } from "@/lib/auth";
import { saveImage } from "@/lib/uploads";
import type { Resident } from "@/lib/types";

export async function GET() {
  return NextResponse.json(getResidents());
}

export async function POST(request: Request) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can manage residents" },
      { status: 403 }
    );
  }
  const body = await request.json();
  const {
    firstName,
    lastName,
    email,
    unitId,
    phone,
    emergencyContact,
    balance = 0,
    photo,
  } = body;

  if (
    typeof firstName !== "string" ||
    typeof lastName !== "string" ||
    typeof email !== "string" ||
    typeof unitId !== "string" ||
    typeof phone !== "string" ||
    typeof emergencyContact?.name !== "string" ||
    typeof emergencyContact?.phone !== "string"
  ) {
    return NextResponse.json(
      { error: "firstName, lastName, email, unitId, phone and emergencyContact are required" },
      { status: 400 }
    );
  }

  const resident: Resident = {
    id: `r${randomUUID().slice(0, 6)}`,
    firstName,
    lastName,
    email,
    unitId,
    phone,
    emergencyContact: {
      name: emergencyContact.name,
      phone: emergencyContact.phone,
    },
    balance: Number.isFinite(balance) ? balance : 0,
    photo:
      typeof photo === "string" && photo.startsWith("data:image/")
        ? saveImage(photo, `resident-${randomUUID().slice(0, 8)}`)
        : null,
    moveInDate: new Date().toISOString(),
    moveOutDate: null,
  };

  return NextResponse.json(addResident(resident), { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can update balances" },
      { status: 403 }
    );
  }
  const body = await request.json();
  const { id, balance } = body;

  if (typeof id !== "string" || typeof balance !== "number") {
    return NextResponse.json(
      { error: "id and balance are required" },
      { status: 400 }
    );
  }

  const updated = updateResidentBalance(id, balance);
  if (!updated) {
    return NextResponse.json({ error: "Resident not found" }, { status: 404 });
  }
  return NextResponse.json(updated);
}
