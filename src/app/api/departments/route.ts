import { NextResponse } from "next/server";
import {
  addDepartment,
  getDepartmentNames,
  getDepartments,
} from "@/lib/db";
import { getSession } from "@/lib/auth";
import type { Department } from "@/lib/types";

export async function GET() {
  return NextResponse.json(getDepartments());
}

export async function POST(request: Request) {
  const user = await getSession();
  if (!user || user.role !== "super_admin") {
    return NextResponse.json(
      { error: "Only the super admin can create departments" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { name, description = "", lead = "" } = body;

  if (typeof name !== "string" || name.trim().length === 0) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }

  const clean = name.trim();
  if (
    getDepartmentNames().some(
      (n) => n.toLowerCase() === clean.toLowerCase()
    )
  ) {
    return NextResponse.json(
      { error: "A department with that name already exists" },
      { status: 409 }
    );
  }

  const department: Department = {
    id: clean.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name: clean,
    description: typeof description === "string" ? description : "",
    lead: typeof lead === "string" ? lead : "",
  };

  return NextResponse.json(addDepartment(department), { status: 201 });
}
