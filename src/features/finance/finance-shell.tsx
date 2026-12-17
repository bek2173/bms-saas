"use client";

import { useState, type ReactNode } from "react";
import AddFinanceForm from "@/features/finance/add-finance-form";
import { btnPrimary } from "@/components/ui";

export default function FinanceShell({
  subtitle,
  children,
}: {
  subtitle: string;
  children: ReactNode;
}) {
  const [showForm, setShowForm] = useState(false);

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Finance</h1>
          <p className="mt-1 text-sm text-taupe">{subtitle}</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className={btnPrimary}>
          {showForm ? "Close" : "Add month"}
        </button>
      </div>
      {showForm && <AddFinanceForm onClose={() => setShowForm(false)} />}
      {children}
    </>
  );
}
