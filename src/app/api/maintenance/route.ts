import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import {
  addMaintenanceRequest,
  getMaintenanceRequests,
  getUsers,
  updateMaintenanceRequest,
} from "@/lib/db";
import {
  MAINTENANCE_STATUSES,
  type MaintenanceRequest,
  type MaintenanceStatus,
} from "@/lib/types";
import { getSession, isAdmin, isManager } from "@/lib/auth";

export async function GET() {
  const user = await getSession();
  let requests = getMaintenanceRequests();
  // Department staff only see their own team's tasks.
  if (user?.role !== "super_admin") {
    if (user?.department) {
      requests = requests.filter((r) => r.department === user.department);
    } else {
      requests = [];
    }
  }
  return NextResponse.json(requests);
}

export async function POST(request: Request) {
  if (!(await isAdmin(await getSession()))) {
    return NextResponse.json(
      { error: "Only the super admin can create maintenance requests" },
      { status: 403 }
    );
  }
  const body = await request.json();
  const {
    residentId,
    title,
    description,
    assignedTo = "unassigned",
    assigneeId = null,
    department = "unassigned",
  } = body;

  if (
    typeof residentId !== "string" ||
    typeof title !== "string" ||
    typeof description !== "string"
  ) {
    return NextResponse.json(
      { error: "residentId, title and description are required" },
      { status: 400 }
    );
  }

  const worker =
    typeof assigneeId === "string" && assigneeId
      ? getUsers().find((u) => u.id === assigneeId)
      : null;

  const requestItem: MaintenanceRequest = {
    id: `mr${randomUUID().slice(0, 6)}`,
    residentId,
    title,
    description,
    status: "open",
    createdAt: new Date().toISOString(),
    assignedTo: worker ? worker.name : typeof assignedTo === "string" ? assignedTo : "unassigned",
    assigneeId: worker ? worker.id : null,
    department: typeof department === "string" ? department : "unassigned",
    completionNote: null,
    completedAt: null,
    deptApprovedBy: null,
    deptApprovedAt: null,
    approvedAt: null,
    approvedBy: null,
    photos: [],
  };

  return NextResponse.json(addMaintenanceRequest(requestItem), { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to update maintenance requests" },
      { status: 401 }
    );
  }
  const body = await request.json();
  const { id, status, assignedTo, assigneeId, department, completionNote } = body;

  if (typeof id !== "string") {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const target = getMaintenanceRequests().find((r) => r.id === id);
  if (!target) {
    return NextResponse.json(
      { error: "Maintenance request not found" },
      { status: 404 }
    );
  }

  const superAdmin = isAdmin(user);
  const manager = isManager(user) && target.department === user.department;
  const worker =
    user.role === "department_worker" && target.department === user.department;

  const patch: Partial<
    Pick<
      MaintenanceRequest,
      | "status"
      | "assignedTo"
      | "assigneeId"
      | "department"
      | "completionNote"
      | "completedAt"
      | "deptApprovedBy"
      | "deptApprovedAt"
      | "approvedAt"
      | "approvedBy"
    >
  > = {};

  if (!superAdmin && !manager && !worker) {
    return NextResponse.json(
      { error: "You can only update maintenance for your department" },
      { status: 403 }
    );
  }

  // ---------- Department routing: super admin only ----------
  if (typeof department === "string") {
    if (!superAdmin) {
      return NextResponse.json(
        { error: "Only the super admin can route maintenance to a department" },
        { status: 403 }
      );
    }
    patch.department = department;
    if (department === "unassigned") {
      patch.assigneeId = null;
      patch.assignedTo = "unassigned";
    }
  }

  // ---------- Worker assignment: manager (or super admin) ----------
  if (typeof assigneeId === "string") {
    if (!superAdmin && !manager) {
      return NextResponse.json(
        { error: "Only the department manager can assign workers" },
        { status: 403 }
      );
    }
    if (assigneeId === "") {
      patch.assigneeId = null;
      patch.assignedTo = "unassigned";
    } else {
      const assignee = getUsers().find((u) => u.id === assigneeId);
      if (!assignee || assignee.department !== target.department) {
        return NextResponse.json(
          { error: "Worker must belong to the request's department" },
          { status: 400 }
        );
      }
      patch.assigneeId = assignee.id;
      patch.assignedTo = assignee.name;
    }
  }
  if (typeof assignedTo === "string" && superAdmin) {
    patch.assignedTo = assignedTo;
  }

  // ---------- Status transitions (the approval chain) ----------
  if (typeof status === "string") {
    if (!(MAINTENANCE_STATUSES as string[]).includes(status)) {
      return NextResponse.json({ error: "Unknown status" }, { status: 400 });
    }
    const s = status as MaintenanceStatus;

    const workerMay =
      worker &&
      (target.assigneeId === user.id || (s === "in_progress" && target.assigneeId === null)) &&
      ((s === "in_progress" && target.status === "open") ||
        (s === "awaiting_department" && target.status === "in_progress"));
    const managerMay =
      manager &&
      ((s === "awaiting_approval" && target.status === "awaiting_department") ||
        (s === "in_progress" &&
          (target.status === "awaiting_department" || target.status === "open")));
    const adminMay =
      superAdmin &&
      ((s === "resolved" && target.status === "awaiting_approval") ||
        (s === "closed" && target.status === "resolved") ||
        (s === "in_progress" && target.status !== "closed"));

    if (!workerMay && !managerMay && !adminMay) {
      return NextResponse.json(
        { error: "You are not allowed to move this request to that status" },
        { status: 403 }
      );
    }

    patch.status = s;
    if (s === "awaiting_department") {
      patch.completedAt = new Date().toISOString();
      patch.completionNote =
        typeof completionNote === "string" && completionNote.trim()
          ? completionNote.trim()
          : null;
    } else if (s === "awaiting_approval") {
      patch.deptApprovedBy = user.name;
      patch.deptApprovedAt = new Date().toISOString();
    } else if (s === "resolved") {
      patch.approvedAt = new Date().toISOString();
      patch.approvedBy = user.name;
    } else if (
      s === "in_progress" &&
      (target.status === "awaiting_department" ||
        target.status === "awaiting_approval" ||
        target.status === "resolved")
    ) {
      // Reopened: clear the completion bookkeeping (approval history is kept).
      patch.completedAt = null;
      patch.completionNote = null;
    }
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  const updated = updateMaintenanceRequest(id, patch);
  if (!updated) {
    return NextResponse.json(
      { error: "Maintenance request not found" },
      { status: 404 }
    );
  }
  return NextResponse.json(updated);
}
