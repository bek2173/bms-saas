"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGet } from "./api";
import type {
  Department,
  FinanceRecord,
  Inquiry,
  MaintenanceRequest,
  PublicUser,
  Resident,
  RoomInspection,
  RoutineInspection,
  Unit,
} from "./types";

export const qk = {
  units: ["units"] as const,
  residents: ["residents"] as const,
  maintenance: ["maintenance"] as const,
  finance: ["finance"] as const,

  inquiries: ["inquiries"] as const,
  departments: ["departments"] as const,
  inspections: ["inspections"] as const,
  users: (department: string | null = null) =>
    ["users", department ?? "all"] as const,
};

export function useUnits() {
  return useQuery({ queryKey: qk.units, queryFn: () => apiGet<Unit[]>("/api/units") });
}

export function useResidents() {
  return useQuery({
    queryKey: qk.residents,
    queryFn: () => apiGet<Resident[]>("/api/residents"),
  });
}

export function useMaintenanceRequests() {
  return useQuery({
    queryKey: qk.maintenance,
    queryFn: () => apiGet<MaintenanceRequest[]>("/api/maintenance"),
  });
}

export function useFinanceRecords() {
  return useQuery({
    queryKey: qk.finance,
    queryFn: () => apiGet<FinanceRecord[]>("/api/finance"),
  });
}



export function useInquiries() {
  return useQuery({
    queryKey: qk.inquiries,
    queryFn: () => apiGet<Inquiry[]>("/api/inquiries"),
  });
}

export function useDepartments() {
  return useQuery({
    queryKey: qk.departments,
    queryFn: () => apiGet<Department[]>("/api/departments"),
  });
}

export function useInspections() {
  return useQuery({
    queryKey: qk.inspections,
    queryFn: () => apiGet<RoutineInspection[]>("/api/inspections"),
  });
}

export const roomInspections = ["roomInspections"] as const;

export function useRoomInspections() {
  return useQuery({
    queryKey: roomInspections,
    queryFn: () => apiGet<RoomInspection[]>("/api/inspections/rooms"),
  });
}

export function useUsers(department?: string) {
  const query = department ? `?department=${encodeURIComponent(department)}` : "";
  return useQuery({
    queryKey: qk.users(department ?? null),
    queryFn: () => apiGet<PublicUser[]>(`/api/users${query}`),
  });
}
