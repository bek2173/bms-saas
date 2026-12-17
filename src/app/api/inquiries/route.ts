import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import {
  addInquiry,
  getDepartmentNames,
  getInquiries,
  getUsers,
  setInquiryStatus,
  submitInspectionReport,
  updateInquiry,
} from "@/lib/db";
import {
  INQUIRY_STATUSES,
  INSPECTION_OUTCOMES,
  MAX_INQUIRY_PHOTOS,
  type Inquiry,
  type InquiryStatus,
  type InspectionReport,
} from "@/lib/types";
import { getSession, isAdmin, isManager } from "@/lib/auth";
import { checkRateLimit, clientIp, pruneRateLimits } from "@/lib/rate-limit";
import { saveImage } from "@/lib/uploads";

const INQUIRY_WINDOW_MS = 60 * 60 * 1000;
const INQUIRIES_PER_IP = 10;

export async function GET() {
  return NextResponse.json(getInquiries());
}

export async function POST(request: Request) {
  const body = await request.json();
  const {
    residentId,
    tenantName,
    tenantEmail,
    unitLabel,
    title,
    description,
    suggestedDepartment = null,
    photos = [],
  } = body;

  if (
    typeof tenantName !== "string" ||
    typeof tenantEmail !== "string" ||
    typeof unitLabel !== "string" ||
    typeof title !== "string" ||
    typeof description !== "string"
  ) {
    return NextResponse.json(
      {
        error:
          "tenantName, tenantEmail, unitLabel, title and description are required",
      },
      { status: 400 }
    );
  }

  pruneRateLimits();
  const limited = checkRateLimit(`inq:${clientIp(request)}`, {
    limit: INQUIRIES_PER_IP,
    windowMs: INQUIRY_WINDOW_MS,
  });
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many inquiries from this connection. Try again later." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } }
    );
  }

  const id = `inq${randomUUID().slice(0, 6)}`;

  const rawPhotos = Array.isArray(photos)
    ? photos.filter((p): p is string => typeof p === "string")
    : [];
  const photoPaths: string[] = [];
  for (const [i, src] of rawPhotos.slice(0, MAX_INQUIRY_PHOTOS).entries()) {
    const saved = saveImage(src, `${id}-${i}`);
    if (saved) photoPaths.push(saved);
  }

  const inquiry: Inquiry = {
    id,
    residentId: typeof residentId === "string" ? residentId : null,
    tenantName,
    tenantEmail,
    unitLabel,
    title,
    description,
    status: "submitted",
    department: "unassigned",
    assigneeId: null,
    suggestedDepartment:
      typeof suggestedDepartment === "string" &&
      getDepartmentNames().includes(suggestedDepartment)
        ? suggestedDepartment
        : null,
    createdAt: new Date().toISOString(),
    report: null,
    photos: photoPaths,
  };

  return NextResponse.json(addInquiry(inquiry), { status: 201 });
}

export async function PATCH(request: Request) {
  const body = await request.json();
  const { id, department, status, assigneeId, report } = body;

  if (typeof id !== "string") {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in to update inquiries" }, { status: 401 });
  }
  const target = getInquiries().find((i) => i.id === id);
  if (!target) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }

  const isSuperAdmin = isAdmin(user);
  const deptManager = isManager(user) && target.department === user.department;
  const deptMember =
    user.role !== "super_admin" && target.department === user.department;

  // ---------- Assign / reassign the department: super admin only ----------
  if (typeof department === "string") {
    if (!isSuperAdmin) {
      return NextResponse.json(
        { error: "Only the super admin can assign departments" },
        { status: 403 }
      );
    }
    if (!getDepartmentNames().includes(department)) {
      return NextResponse.json(
        { error: "Unknown department" },
        { status: 400 }
      );
    }
    const updated = updateInquiry(id, {
      department,
      status: "assigned",
      assigneeId: null,
    });
    if (!updated) return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    return NextResponse.json(updated);
  }

  // ---------- Assign a worker: super admin or department manager ----------
  if (typeof assigneeId === "string" && assigneeId !== "") {
    if (!isSuperAdmin && !deptManager) {
      return NextResponse.json(
        { error: "Only the department manager (or super admin) can assign workers" },
        { status: 403 }
      );
    }
    const worker = getUsers().find((u) => u.id === assigneeId);
    if (!worker || worker.department !== target.department) {
      return NextResponse.json(
        { error: "Worker must belong to the inquiry's department" },
        { status: 400 }
      );
    }
    const updated = updateInquiry(id, {
      assigneeId,
      status: target.status === "submitted" ? "assigned" : target.status,
    });
    if (!updated) return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    return NextResponse.json(updated);
  }

  // ---------- Inspection report: assigned worker or manager ----------
  if (report && typeof report === "object") {
    if (!deptMember) {
      return NextResponse.json(
        { error: "Only staff of the assigned department can file reports" },
        { status: 403 }
      );
    }
    if (user.role === "department_worker" && target.assigneeId !== user.id) {
      return NextResponse.json(
        { error: "Only the assigned worker can file this report" },
        { status: 403 }
      );
    }
    const { text, outcome, inspectedBy } = report;
    if (
      typeof text !== "string" ||
      typeof outcome !== "string" ||
      !(INSPECTION_OUTCOMES as readonly string[]).includes(outcome) ||
      typeof inspectedBy !== "string"
    ) {
      return NextResponse.json(
        { error: "report needs text, a valid outcome and inspectedBy" },
        { status: 400 }
      );
    }
    const inspectionReport: InspectionReport = {
      text,
      outcome,
      inspectedBy,
      date: new Date().toISOString(),
    };
    const updated = submitInspectionReport(id, inspectionReport);
    if (!updated) return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    return NextResponse.json(updated);
  }

  // ---------- Status transitions ----------
  if (
    typeof status === "string" &&
    (INQUIRY_STATUSES as string[]).includes(status)
  ) {
    const allowed =
      isSuperAdmin ||
      (deptMember &&
        ((status === "inspecting" &&
          (user.role === "department_manager" ||
            target.assigneeId === user.id)) ||
          (status === "awaiting_approval" &&
            user.role === "department_manager" &&
            target.status === "report_submitted")));
    if (!allowed) {
      return NextResponse.json(
        { error: "You are not allowed to move this inquiry to that status" },
        { status: 403 }
      );
    }
    const updated = setInquiryStatus(id, status as InquiryStatus);
    if (!updated) return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    return NextResponse.json(updated);
  }

  return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
}
