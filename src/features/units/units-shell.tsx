"use client";

import { useMemo, useState, type ReactNode } from "react";
import AddUnitForm from "@/features/units/add-unit-form";
import { btnPrimary } from "@/components/ui";
import { useUnits } from "@/lib/queries";

export default function UnitsShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const [showForm, setShowForm] = useState(false);
  const { data: units = [] } = useUnits();
  const buildings = useMemo(
    () => [...new Set(units.map((u) => u.building))].sort(),
    [units]
  );

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">{title}</h1>
          <p className="mt-1 text-sm text-taupe">{subtitle}</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className={btnPrimary}>
          {showForm ? "Close" : "Add unit"}
        </button>
      </div>
      {showForm && (
        <AddUnitForm
          buildings={buildings}
          onClose={() => setShowForm(false)}
        />
      )}
      {children}
    </>
  );
}
