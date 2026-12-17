import { NextResponse } from "next/server";
import { getRoomInspections, updateRoomInspection, deleteRoomInspection } from "@/lib/db";
import { getSession, isAdmin, isManager } from "@/lib/auth";
import { removeStoredUpload } from "@/lib/uploads";
import type { RoomInspection, ChecklistItem, ChecklistItemStatus } from "@/lib/types";
import { CHECKLIST_ITEM_STATUSES } from "@/lib/types";

async function mayEdit(
  record: RoomInspection
): Promise<{ ok: boolean; error?: string }> {
  const user = await getSession();
  if (!user) return { ok: false, error: "Sign in to edit checklists" };
  if (isAdmin(user)) return { ok: true };
  if (isManager(user)) return { ok: true };
  return { ok: false, error: "Only managers or admins can edit checklists" };
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const target = getRoomInspections().find((r) => r.id === id);
  if (!target) {
    return NextResponse.json({ error: "Room inspection not found" }, { status: 404 });
  }
  const gate = await mayEdit(target);
  if (!gate.ok) {
    return NextResponse.json({ error: gate.error }, { status: 403 });
  }

  const body = await request.json();
  const patch: Partial<RoomInspection> = {};

  // Update individual checklist item
  if (body.itemId && typeof body.itemId === "string") {
    const items = [...target.items];
    const idx = items.findIndex((i) => i.id === body.itemId);
    if (idx === -1) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const itemPatch: Partial<ChecklistItem> = { ...items[idx] };

    if (body.status && (CHECKLIST_ITEM_STATUSES as readonly string[]).includes(body.status)) {
      itemPatch.status = body.status as ChecklistItemStatus;
    }
    if (typeof body.notes === "string") {
      itemPatch.notes = body.notes;
    }
    if (body.inspectedBy && typeof body.inspectedBy === "string") {
      itemPatch.inspectedBy = body.inspectedBy;
    }
    if (body.status && body.status !== "pending") {
      itemPatch.inspectedAt = new Date().toISOString();
    }

    // Handle item photos - only when status is changing to 'fail'
    if (Array.isArray(body.itemPhotos) && body.status === "fail") {
      for (const p of itemPatch.photos ?? []) removeStoredUpload(p);
      const newPhotos: string[] = [];
      const { saveImage } = await import("@/lib/uploads");
      for (const [i, src] of body.itemPhotos.filter((p: unknown): p is string => typeof p === "string").entries()) {
        const saved = saveImage(src, `${target.id}-${items[idx].id}-${i}`);
        if (saved) newPhotos.push(saved);
      }
      itemPatch.photos = newPhotos;
    }

    items[idx] = { ...items[idx], ...itemPatch };
    patch.items = items;

    // Check if all items are done
    const allDone = items.every((i) => i.status !== "pending");
    if (allDone) {
      patch.status = "completed";
      patch.completedAt = new Date().toISOString();
    } else if (items.some((i) => i.status !== "pending")) {
      patch.status = "in_progress";
    }
  }

  // Update overall notes
  if (typeof body.notes === "string" && !body.itemId) {
    patch.notes = body.notes;
  }

  // Update cover photos
  if (Array.isArray(body.photos) && !body.itemId) {
    for (const p of target.photos ?? []) removeStoredUpload(p);
    patch.photos = body.photos;
  }

  // Force status change (e.g., reopen)
  if (body.status && typeof body.status === "string" && !body.itemId) {
    if (["pending", "in_progress", "completed"].includes(body.status)) {
      patch.status = body.status as RoomInspection["status"];
      if (body.status === "completed") {
        patch.completedAt = new Date().toISOString();
      } else {
        patch.completedAt = null;
      }
    }
  }

  const updated = updateRoomInspection(id, patch);
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const target = getRoomInspections().find((r) => r.id === id);
  if (!target) {
    return NextResponse.json({ error: "Room inspection not found" }, { status: 404 });
  }
  const gate = await mayEdit(target);
  if (!gate.ok) {
    return NextResponse.json({ error: gate.error }, { status: 403 });
  }

  // Clean up photos
  for (const p of target.photos ?? []) removeStoredUpload(p);
  for (const item of target.items ?? []) {
    for (const p of item.photos ?? []) removeStoredUpload(p);
  }

  const removed = deleteRoomInspection(id);
  return NextResponse.json(removed);
}
