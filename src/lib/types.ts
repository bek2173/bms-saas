export interface Unit {
  id: string;
  building: string;
  floor: number;
  number: string;
  type: string;
  squareMeters: number;
}

export interface EmergencyContact {
  name: string;
  phone: string;
}

export interface Resident {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  unitId: string;
  phone: string;
  emergencyContact: EmergencyContact;
  balance: number;
  /** Profile photo path (e.g. /uploads/avatar-xxx.jpg) or null. */
  photo: string | null;
  /** ISO date the resident moved into the unit. */
  moveInDate: string | null;
  /** ISO date the resident moved out (null if still living there). */
  moveOutDate: string | null;
}

export type MaintenanceStatus =
  | "open"
  | "in_progress"
  | "awaiting_department"
  | "awaiting_approval"
  | "resolved"
  | "closed";

export interface MaintenanceRequest {
  id: string;
  residentId: string;
  title: string;
  description: string;
  status: MaintenanceStatus;
  createdAt: string;
  /** Display name of the assigned worker (or "unassigned"). */
  assignedTo: string;
  /** User id of the department worker assigned to do the job. */
  assigneeId: string | null;
  /** Team that owns the request (Plumbing, HVAC, … or "unassigned"). */
  department: string;
  /** Worker's note when they mark the work done. */
  completionNote: string | null;
  completedAt: string | null;
  /** Department manager approval (worker done -> sent to super admin). */
  deptApprovedBy: string | null;
  deptApprovedAt: string | null;
  /** Super admin final approval. */
  approvedAt: string | null;
  approvedBy: string | null;
  photos: string[];
}

export interface FinanceRecord {
  month: string;
  rentDue: number;
  waterElectricity: number;
  totalDue: number;
  paidAmount: number;
  dueDate: string;
}


export const MAINTENANCE_STATUSES: MaintenanceStatus[] = [
  "open",
  "in_progress",
  "awaiting_department",
  "awaiting_approval",
  "resolved",
  "closed",
];

export type InquiryStatus =
  | "submitted"
  | "assigned"
  | "inspecting"
  | "report_submitted"
  | "awaiting_approval"
  | "resolved";

export interface InspectionReport {
  text: string;
  outcome: string;
  inspectedBy: string;
  date: string;
}

export interface Inquiry {
  id: string;
  residentId: string | null;
  tenantName: string;
  tenantEmail: string;
  unitLabel: string;
  title: string;
  description: string;
  status: InquiryStatus;
  department: string;
  /** User id of the department worker assigned to handle it. */
  assigneeId: string | null;
  /** Optional department the tenant suggested when reporting. */
  suggestedDepartment: string | null;
  createdAt: string;
  report: InspectionReport | null;
  photos: string[];
}

export const MAX_INQUIRY_PHOTOS = 4;

export const INQUIRY_STATUSES: InquiryStatus[] = [
  "submitted",
  "assigned",
  "inspecting",
  "report_submitted",
  "awaiting_approval",
  "resolved",
];

export interface Department {
  id: string;
  name: string;
  description: string;
  lead: string;
}

export type Role = "super_admin" | "department_manager" | "department_worker";

/** User shape safe to expose to the client (no credentials). */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string | null;
  photo: string | null;
}

export const DEPARTMENTS = [
  "Plumbing",
  "Electrical",
  "HVAC",
  "Security",
  "Cleaning",
  "Landscaping",
  "General Maintenance",
  "IT",
] as const;

export const INSPECTION_OUTCOMES = [
  "Issue confirmed - repair needed",
  "Repaired on site",
  "No fault found",
  "Needs replacement",
  "Escalated to external contractor",
] as const;

/** Standalone routine inspections logged by each department. */
export interface RoutineInspection {
  id: string;
  department: string;
  title: string;
  /** e.g. Fire safety, Elevator, Plumbing, Electrical */
  category: string;
  /** ISO date the inspection took place. */
  date: string;
  /** Name of the person who performed the inspection. */
  inspector: string;
  outcome: "passed" | "needs_attention" | "failed";
  findings: string;
  /** Optional photos attached to the inspection (public paths). */
  photos: string[];
  createdById: string | null;
  createdAt: string;
}

export const INSPECTION_CATEGORIES = [
  "Fire safety",
  "Elevator",
  "Plumbing",
  "Electrical",
  "HVAC",
  "Structural",
  "General walkthrough",
] as const;

export const INSPECTION_RESULTS = [
  "passed",
  "needs_attention",
  "failed",
] as const;

/** Frequency of room inspections. */
export type InspectionFrequency = "daily" | "weekly" | "monthly" | "quarterly";

/** Status of an individual checklist item per department. */
export type ChecklistItemStatus = "pending" | "pass" | "fail" | "na";

/** A single department check within a room inspection checklist. */
export interface ChecklistItem {
  id: string;
  department: string;
  status: ChecklistItemStatus;
  notes: string;
  photos: string[];
  inspectedBy: string | null;
  inspectedAt: string | null;
}

/** A room-level inspection checklist that covers multiple departments. */
export interface RoomInspection {
  id: string;
  unitId: string;
  building: string;
  frequency: InspectionFrequency;
  status: "pending" | "in_progress" | "completed";
  items: ChecklistItem[];
  notes: string;
  photos: string[];
  createdBy: string;
  createdAt: string;
  completedAt: string | null;
}

export const INSPECTION_FREQUENCIES: InspectionFrequency[] = [
  "daily",
  "weekly",
  "monthly",
  "quarterly",
];

export const CHECKLIST_ITEM_STATUSES: ChecklistItemStatus[] = [
  "pending",
  "pass",
  "fail",
  "na",
];
