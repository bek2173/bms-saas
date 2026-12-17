import { NextResponse } from "next/server";
import { getFinanceRecords, recordPayment, upsertFinanceRecord } from "@/lib/db";
import { adminOnly } from "@/lib/auth";
import type { FinanceRecord } from "@/lib/types";

export async function GET() {
  return NextResponse.json(getFinanceRecords());
}

export async function POST(request: Request) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can manage finance" },
      { status: 403 }
    );
  }
  const body = await request.json();
  const { month, rentDue, waterElectricity, dueDate } = body;

  if (
    typeof month !== "string" ||
    typeof rentDue !== "number" ||
    typeof waterElectricity !== "number" ||
    typeof dueDate !== "string"
  ) {
    return NextResponse.json(
      { error: "month, rentDue, waterElectricity and dueDate are required" },
      { status: 400 }
    );
  }

  const record: FinanceRecord = {
    month,
    rentDue,
    waterElectricity,
    totalDue: rentDue + waterElectricity,
    paidAmount: 0,
    dueDate,
  };

  return NextResponse.json(upsertFinanceRecord(record), { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can record payments" },
      { status: 403 }
    );
  }
  const body = await request.json();
  const { month, amount } = body;

  if (typeof month !== "string" || typeof amount !== "number" || amount <= 0) {
    return NextResponse.json(
      { error: "month and a positive amount are required" },
      { status: 400 }
    );
  }

  const updated = recordPayment(month, amount);
  if (!updated) {
    return NextResponse.json(
      { error: "No finance record for that month" },
      { status: 404 }
    );
  }
  return NextResponse.json(updated);
}
