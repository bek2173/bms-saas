import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { addUnit, getUnits } from "@/lib/db";
import { adminOnly } from "@/lib/auth";
import type { Unit } from "@/lib/types";

export async function GET() {
  return NextResponse.json(getUnits());
}

export async function POST(request: Request) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can manage units" },
      { status: 403 }
    );
  }
  const body = await request.json();
  const { building, floor, number, type, squareMeters } = body;

  if (
    typeof building !== "string" ||
    typeof floor !== "number" ||
    typeof number !== "string" ||
    typeof type !== "string" ||
    typeof squareMeters !== "number"
  ) {
    return NextResponse.json(
      { error: "building, floor, number, type and squareMeters are required" },
      { status: 400 }
    );
  }

  const unit: Unit = {
    id: `u${randomUUID().slice(0, 6)}`,
    building,
    floor,
    number,
    type,
    squareMeters,
  };

  return NextResponse.json(addUnit(unit), { status: 201 });
}
