import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getRoomInspections, addRoomInspection, getUnits, getDepartments } from "@/lib/db";
import type { ChecklistItem, InspectionFrequency, RoomInspection } from "@/lib/types";
import { getSession, isAdmin, isManager } from "@/lib/auth";
import { saveImage } from "@/lib/uploads";

const MAX_ROOM_PHOTOS = 6;

export async function GET() {
  const user = await getSession();
  let records = getRoomInspections();

  if (user?.role !== "super_admin") {
    if (user?.department) {
      records = records.filter((r) => {
        const items = r.items.some((i) => i.department === user.department);
        return items || r.createdBy === user.id;
      });
    } else {
      records = [];
    }
  }

  return NextResponse.json(records);
}

export async function POST(request: Request) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in to create an inspection checklist" }, { status: 401 });
  }

  const body = await request.json();
  const { unitId, building, frequency, notes, photos: rawPhotos = [] } = body;

  if (typeof unitId !== "string" || !unitId) {
    return NextResponse.json({ error: "unitId is required" }, { status: 400 });
  }
  if (typeof building !== "string" || !building) {
    return NextResponse.json({ error: "building is required" }, { status: 400 });
  }
  if (!["daily", "weekly", "monthly", "quarterly"].includes(frequency)) {
    return NextResponse.json({ error: "A valid frequency is required" }, { status: 400 });
  }

  const departments = getDepartments().map((d) => d.name);
  if (departments.length === 0) {
    return NextResponse.json({ error: "No departments configured" }, { status: 400 });
  }

  const id = `rick${randomUUID().slice(0, 6)}`;

  // Save optional cover photos
  const photoPaths: string[] = [];
  if (Array.isArray(rawPhotos)) {
    for (const [i, src] of rawPhotos.filter((p: unknown): p is string => typeof p === "string").slice(0, MAX_ROOM_PHOTOS).entries()) {
      const saved = saveImage(src, `${id}-${i}`);
      if (saved) photoPaths.push(saved);
    }
  }

  const items: ChecklistItem[] = departments.map((dept) => ({
    id: `${id}-${dept.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    department: dept,
    status: "pending" as const,
    notes: "",
    photos: [],
    inspectedBy: null,
    inspectedAt: null,
  }));

  const inspection: RoomInspection = {
    id,
    unitId,
    building,
    frequency: frequency as InspectionFrequency,
    status: "in_progress",
    items,
    notes: typeof notes === "string" ? notes : "",
    photos: photoPaths,
    createdBy: user.name,
    createdAt: new Date().toISOString(),
    completedAt: null,
  };

  return NextResponse.json(addRoomInspection(inspection), { status: 201 });
}
