import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import {
  addInspection,
  getDepartmentNames,
  getInspections,
} from "@/lib/db";
import {
  INSPECTION_CATEGORIES,
  INSPECTION_RESULTS,
  type RoutineInspection,
} from "@/lib/types";
import { getSession } from "@/lib/auth";
import { saveImage } from "@/lib/uploads";

const MAX_INSPECTION_PHOTOS = 4;

export async function GET() {
  const user = await getSession();
  let records = getInspections();
  // Department staff only see their own team's routine inspections.
  if (user?.role !== "super_admin") {
    if (user?.department) {
      records = records.filter((r) => r.department === user.department);
    } else {
      records = [];
    }
  }
  return NextResponse.json(records);
}

export async function POST(request: Request) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to file an inspection report" },
      { status: 401 }
    );
  }
  const body = await request.json();
  const {
    department,
    title,
    category,
    date,
    inspector,
    outcome,
    findings,
  } = body;

  if (
    typeof title !== "string" ||
    title.trim().length === 0 ||
    typeof findings !== "string" ||
    findings.trim().length === 0 ||
    typeof date !== "string"
  ) {
    return NextResponse.json(
      { error: "title, findings and date are required" },
      { status: 400 }
    );
  }
  if (
    typeof category !== "string" ||
    !(INSPECTION_CATEGORIES as readonly string[]).includes(category)
  ) {
    return NextResponse.json(
      { error: "A valid inspection category is required" },
      { status: 400 }
    );
  }
  if (
    typeof outcome !== "string" ||
    !(INSPECTION_RESULTS as readonly string[]).includes(outcome)
  ) {
    return NextResponse.json(
      { error: "A valid outcome is required" },
      { status: 400 }
    );
  }

  // Department staff can only file for their own department; the super admin
  // can file for any department.
  let cleanDept: string | null = null;
  if (typeof department === "string" && getDepartmentNames().includes(department)) {
    cleanDept = department;
  } else if (user.department) {
    cleanDept = user.department;
  }
  if (!cleanDept) {
    return NextResponse.json(
      { error: "A valid department is required" },
      { status: 400 }
    );
  }
  if (user.role !== "super_admin" && cleanDept !== user.department) {
    return NextResponse.json(
      { error: "You can only file inspections for your own department" },
      { status: 403 }
    );
  }

  const id = `insp${randomUUID().slice(0, 6)}`;

  const rawPhotos = Array.isArray(body.photos)
    ? body.photos.filter((p: unknown): p is string => typeof p === "string")
    : [];
  const photoPaths: string[] = [];
  for (const [i, src] of rawPhotos.slice(0, MAX_INSPECTION_PHOTOS).entries()) {
    const saved = saveImage(src, `${id}-${i}`);
    if (saved) photoPaths.push(saved);
  }

  const record: RoutineInspection = {
    id,
    department: cleanDept,
    title: title.trim(),
    category,
    date: new Date(date).toISOString(),
    inspector: typeof inspector === "string" && inspector.trim() ? inspector.trim() : user.name,
    outcome: outcome as RoutineInspection["outcome"],
    findings: findings.trim(),
    photos: photoPaths,
    createdById: user.id,
    createdAt: new Date().toISOString(),
  };

  return NextResponse.json(addInspection(record), { status: 201 });
}
