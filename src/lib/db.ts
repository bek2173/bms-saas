import fs from "node:fs";
import path from "node:path";
import type {
  Department,
  FinanceRecord,
  Inquiry,
  InquiryStatus,
  InspectionReport,
  MaintenanceRequest,
  Resident,
  RoomInspection,
  RoutineInspection,
  Unit,
} from "./types";
import type { User } from "./auth";
import { DEPARTMENTS } from "./types";

const dataDir = path.join(process.cwd(), "data");

function readCollection<T>(name: string): T[] {
  try {
    const raw = fs.readFileSync(path.join(dataDir, `${name}.json`), "utf-8");
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
}

function writeCollection<T>(name: string, data: T[]): void {
  // Atomic write: dump to a temp file then rename over the target, so a
  // crash mid-write never leaves a truncated JSON file behind.
  const file = path.join(dataDir, `${name}.json`);
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

// Users
export function getUsers(): User[] {
  return readCollection<User>("users");
}

export function addUser(user: User): User {
  const users = getUsers();
  users.push(user);
  writeCollection("users", users);
  return user;
}

export function updateUser(
  id: string,
  patch: Partial<
    Pick<
      User,
      | "name"
      | "email"
      | "role"
      | "department"
      | "salt"
      | "passwordHash"
      | "passwordEnc"
      | "photo"
    >
  >
): User | null {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...patch };
  writeCollection("users", users);
  return users[idx];
}

export function deleteUser(id: string): User | null {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  const [removed] = users.splice(idx, 1);
  writeCollection("users", users);
  return removed;
}

// Departments
export function getDepartments(): Department[] {
  const deps = readCollection<Department>("departments");
  if (deps.length === 0) {
    const seeded = DEPARTMENTS.map((name) => ({
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name,
      description: "",
      lead: "",
    }));
    writeCollection("departments", seeded);
    return seeded;
  }
  return deps;
}

export function getDepartmentNames(): string[] {
  return getDepartments().map((d) => d.name);
}

export function addDepartment(department: Department): Department {
  const deps = getDepartments();
  deps.push(department);
  writeCollection("departments", deps);
  return department;
}

export function updateDepartment(
  id: string,
  patch: Partial<Pick<Department, "name" | "description" | "lead">>
): Department | null {
  const deps = getDepartments();
  const idx = deps.findIndex((d) => d.id === id);
  if (idx === -1) return null;
  deps[idx] = { ...deps[idx], ...patch };
  writeCollection("departments", deps);
  return deps[idx];
}

export function deleteDepartment(id: string): Department | null {
  const deps = getDepartments();
  const idx = deps.findIndex((d) => d.id === id);
  if (idx === -1) return null;
  const [removed] = deps.splice(idx, 1);
  writeCollection("departments", deps);
  return removed;
}

// Units
export function getUnits(): Unit[] {
  return readCollection<Unit>("units");
}

export function addUnit(unit: Unit): Unit {
  const units = getUnits();
  units.push(unit);
  writeCollection("units", units);
  return unit;
}

export function deleteUnit(id: string): Unit | null {
  const units = getUnits();
  const idx = units.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  const [removed] = units.splice(idx, 1);
  writeCollection("units", units);
  return removed;
}

// Residents
export function getResidents(): Resident[] {
  return readCollection<Resident>("residents");
}

export function addResident(resident: Resident): Resident {
  const residents = getResidents();
  residents.push(resident);
  writeCollection("residents", residents);
  return resident;
}

export function updateResidentBalance(
  id: string,
  balance: number
): Resident | null {
  const residents = getResidents();
  const idx = residents.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  residents[idx] = { ...residents[idx], balance };
  writeCollection("residents", residents);
  return residents[idx];
}

export function updateResident(
  id: string,
  patch: Partial<
    Pick<
      Resident,
      | "firstName"
      | "lastName"
      | "email"
      | "phone"
      | "unitId"
      | "emergencyContact"
      | "photo"
      | "moveInDate"
      | "moveOutDate"
    >
  >
): Resident | null {
  const residents = getResidents();
  const idx = residents.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  residents[idx] = { ...residents[idx], ...patch };
  writeCollection("residents", residents);
  return residents[idx];
}

export function deleteResident(id: string): Resident | null {
  const residents = getResidents();
  const idx = residents.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  const [removed] = residents.splice(idx, 1);
  writeCollection("residents", residents);
  return removed;
}

// Maintenance requests
export function getMaintenanceRequests(): MaintenanceRequest[] {
  return readCollection<MaintenanceRequest>("maintenance-requests");
}

export function addMaintenanceRequest(
  request: MaintenanceRequest
): MaintenanceRequest {
  const requests = getMaintenanceRequests();
  requests.push(request);
  writeCollection("maintenance-requests", requests);
  return request;
}

export function updateMaintenanceRequest(
  id: string,
  patch: Partial<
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
  >
): MaintenanceRequest | null {
  const requests = getMaintenanceRequests();
  const idx = requests.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  requests[idx] = { ...requests[idx], ...patch };
  writeCollection("maintenance-requests", requests);
  return requests[idx];
}

export function deleteMaintenanceRequest(id: string): MaintenanceRequest | null {
  const requests = getMaintenanceRequests();
  const idx = requests.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  const [removed] = requests.splice(idx, 1);
  writeCollection("maintenance-requests", requests);
  return removed;
}

// Finance
export function getFinanceRecords(): FinanceRecord[] {
  return readCollection<FinanceRecord>("finance");
}

export function upsertFinanceRecord(
  record: FinanceRecord
): FinanceRecord {
  const records = getFinanceRecords();
  const idx = records.findIndex((r) => r.month === record.month);
  if (idx === -1) {
    records.push(record);
  } else {
    records[idx] = record;
  }
  writeCollection("finance", records);
  return record;
}

export function recordPayment(month: string, amount: number): FinanceRecord | null {
  const records = getFinanceRecords();
  const idx = records.findIndex((r) => r.month === month);
  if (idx === -1) return null;
  const paid = Math.min(records[idx].paidAmount + amount, records[idx].totalDue);
  records[idx] = { ...records[idx], paidAmount: paid };
  writeCollection("finance", records);
  return records[idx];
}

export function deleteFinanceRecord(month: string): FinanceRecord | null {
  const records = getFinanceRecords();
  const idx = records.findIndex((r) => r.month === month);
  if (idx === -1) return null;
  const [removed] = records.splice(idx, 1);
  writeCollection("finance", records);
  return removed;
}

// Inquiries

export function getInquiries(): Inquiry[] {
  return readCollection<Inquiry>("inquiries");
}

export function addInquiry(inquiry: Inquiry): Inquiry {
  const inquiries = getInquiries();
  inquiries.push(inquiry);
  writeCollection("inquiries", inquiries);
  return inquiry;
}

export function deleteInquiry(id: string): Inquiry | null {
  const inquiries = getInquiries();
  const idx = inquiries.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  const [removed] = inquiries.splice(idx, 1);
  writeCollection("inquiries", inquiries);
  return removed;
}

export function updateInquiry(
  id: string,
  patch: Partial<
    Pick<
      Inquiry,
      | "status"
      | "department"
      | "assigneeId"
      | "suggestedDepartment"
      | "report"
    >
  >
): Inquiry | null {
  const inquiries = getInquiries();
  const idx = inquiries.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  inquiries[idx] = { ...inquiries[idx], ...patch };
  writeCollection("inquiries", inquiries);
  return inquiries[idx];
}

export function unassignInquiriesForDepartment(
  department: string
): number {
  const inquiries = getInquiries();
  let count = 0;
  for (const i of inquiries) {
    if (i.department === department) {
      i.department = "unassigned";
      i.status = "submitted";
      count++;
    }
  }
  if (count > 0) writeCollection("inquiries", inquiries);
  return count;
}

export function assignDepartment(id: string, department: string): Inquiry | null {
  const inquiries = getInquiries();
  const idx = inquiries.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  inquiries[idx] = { ...inquiries[idx], department, status: "assigned" };
  writeCollection("inquiries", inquiries);
  return inquiries[idx];
}

export function setInquiryStatus(
  id: string,
  status: InquiryStatus
): Inquiry | null {
  const inquiries = getInquiries();
  const idx = inquiries.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  inquiries[idx] = { ...inquiries[idx], status };
  writeCollection("inquiries", inquiries);
  return inquiries[idx];
}

export function submitInspectionReport(
  id: string,
  report: InspectionReport
): Inquiry | null {
  return updateInquiry(id, { report, status: "report_submitted" });
}

// Routine inspections (per-department walkthroughs, safety checks, etc.)

export function getInspections(): RoutineInspection[] {
  return readCollection<RoutineInspection>("inspection-reports");
}

export function addInspection(
  inspection: RoutineInspection
): RoutineInspection {
  const records = getInspections();
  records.push(inspection);
  writeCollection("inspection-reports", records);
  return inspection;
}

export function updateInspection(
  id: string,
  patch: Partial<
    Pick<
      RoutineInspection,
      | "department"
      | "title"
      | "category"
      | "date"
      | "inspector"
      | "outcome"
      | "findings"
      | "photos"
    >
  >
): RoutineInspection | null {
  const records = getInspections();
  const idx = records.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  records[idx] = { ...records[idx], ...patch };
  writeCollection("inspection-reports", records);
  return records[idx];
}

export function deleteInspection(id: string): RoutineInspection | null {
  const records = getInspections();
  const idx = records.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  const [removed] = records.splice(idx, 1);
  writeCollection("inspection-reports", records);
  return removed;
}

// Room inspections (checklist-based per-unit inspections)

export function getRoomInspections(): RoomInspection[] {
  return readCollection<RoomInspection>("room-inspections");
}

export function addRoomInspection(inspection: RoomInspection): RoomInspection {
  const records = getRoomInspections();
  records.push(inspection);
  writeCollection("room-inspections", records);
  return inspection;
}

export function updateRoomInspection(
  id: string,
  patch: Partial<RoomInspection>
): RoomInspection | null {
  const records = getRoomInspections();
  const idx = records.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  records[idx] = { ...records[idx], ...patch };
  writeCollection("room-inspections", records);
  return records[idx];
}

export function deleteRoomInspection(id: string): RoomInspection | null {
  const records = getRoomInspections();
  const idx = records.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  const [removed] = records.splice(idx, 1);
  writeCollection("room-inspections", records);
  return removed;
}
