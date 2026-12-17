import { NextResponse } from "next/server";
import {
  deleteInspection,
  getInspections,
  updateInspection,
} from "@/lib/db";
import {
  INSPECTION_CATEGORIES,
  INSPECTION_RESULTS,
  type RoutineInspection,
} from "@/lib/types";
import { getSession, isAdmin, isManager } from "@/lib/auth";
import { removeStoredUpload } from "@/lib/uploads";

async function mayEdit(
  record: RoutineInspection
): Promise<{ ok: boolean; error?: string }> {
  const user = await getSession();
  if (!user) {
    return { ok: false, error: "Sign in to manage inspections" };
  }
  if (isAdmin(user)) return { ok: true };
  if (isManager(user) && user.department === record.department) {
    return { ok: true };
  }
  return {
    ok: false,
    error: "Only the department manager or super admin can edit inspections",
  };
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const target = getInspections().find((r) => r.id === id);
  if (!target) {
    return NextResponse.json(
      { error: "Inspection report not found" },
      { status: 404 }
    );
  }
  const gate = await mayEdit(target);
  if (!gate.ok) {
    return NextResponse.json({ error: gate.error }, { status: 403 });
  }

  const body = await request.json();
  const patch: Partial<
    Pick<
      RoutineInspection,
      "department" | "title" | "category" | "date" | "inspector" | "outcome" | "findings" | "photos"
    >
  > = {};
  if (typeof body.title === "string" && body.title.trim()) {
    patch.title = body.title.trim();
  }
  if (typeof body.findings === "string" && body.findings.trim()) {
    patch.findings = body.findings.trim();
  }
  if (typeof body.date === "string" && body.date) {
    patch.date = new Date(body.date).toISOString();
  }
  if (typeof body.inspector === "string") {
    patch.inspector = body.inspector.trim() || target.inspector;
  }
  if (
    typeof body.category === "string" &&
    (INSPECTION_CATEGORIES as readonly string[]).includes(body.category)
  ) {
    patch.category = body.category;
  }
  if (
    typeof body.outcome === "string" &&
    (INSPECTION_RESULTS as readonly string[]).includes(body.outcome)
  ) {
    patch.outcome = body.outcome as RoutineInspection["outcome"];
  }

  if (Array.isArray(body.photos)) {
    for (const p of target.photos ?? []) removeStoredUpload(p);
    patch.photos = body.photos;
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }
  const updated = updateInspection(id, patch);
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const target = getInspections().find((r) => r.id === id);
  if (!target) {
    return NextResponse.json(
      { error: "Inspection report not found" },
      { status: 404 }
    );
  }
  const gate = await mayEdit(target);
  if (!gate.ok) {
    return NextResponse.json({ error: gate.error }, { status: 403 });
  }
  for (const p of target.photos ?? []) removeStoredUpload(p);
  const removed = deleteInspection(id);
  return NextResponse.json(removed);
}
