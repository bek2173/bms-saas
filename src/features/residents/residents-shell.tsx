"use client";

import { useState, type ReactNode } from "react";
import AddResidentForm from "@/features/residents/add-resident-form";
import { btnPrimary } from "@/components/ui";
import { useUnits } from "@/lib/queries";

export default function ResidentsShell({
  subtitle,
  children,
}: {
  subtitle: string;
  children: ReactNode;
}) {
  const { data: units = [] } = useUnits();
  const [showForm, setShowForm] = useState(false);

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Residents</h1>
          <p className="mt-1 text-sm text-taupe">{subtitle}</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className={btnPrimary}>
          {showForm ? "Close" : "Add resident"}
        </button>
      </div>
      {showForm && (
        <AddResidentForm units={units} onClose={() => setShowForm(false)} />
      )}
      {children}
    </>
  );
}
