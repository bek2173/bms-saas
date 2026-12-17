"use client";

import { useState, type ReactNode } from "react";
import AddMaintenanceForm from "@/features/maintenance/add-maintenance-form";
import { btnPrimary } from "@/components/ui";
import { useDepartments, useResidents } from "@/lib/queries";
import type { Session } from "@/lib/auth";

export default function MaintenanceShell({
  subtitle,
  children,
  user,
}: {
  subtitle: string;
  children: ReactNode;
  user: Session;
}) {
  const { data: residents = [] } = useResidents();
  const { data: departments = [] } = useDepartments();
  const [showForm, setShowForm] = useState(false);
  const isAdmin = user.role === "super_admin";

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Maintenance</h1>
          <p className="mt-1 text-sm text-taupe">{subtitle}</p>
        </div>
        {isAdmin && (
          <button onClick={() => setShowForm((v) => !v)} className={btnPrimary}>
            {showForm ? "Close" : "New request"}
          </button>
        )}
      </div>
      {showForm && isAdmin && (
        <AddMaintenanceForm
          residents={residents}
          departments={departments}
          onClose={() => setShowForm(false)}
        />
      )}
      {children}
    </>
  );
}
