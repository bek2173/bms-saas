"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { FinanceRecord } from "@/lib/types";
import DataToolbar, { selectCls } from "@/components/data-toolbar";
import PaymentForm from "@/features/finance/payment-form";
import { Card, formatMoney } from "@/components/ui";
import { AreaChart, DonutChart } from "@/components/charts";
import { downloadCsv } from "@/lib/csv";
import { apiSend } from "@/lib/api";
import { qk, useFinanceRecords } from "@/lib/queries";
import { useToast } from "@/components/toast";
import DetailModal, { DetailRow } from "@/components/detail-modal";
import { EyeIcon, TrashIcon } from "@/components/icons";

type Filter = "all" | "paid" | "partial" | "unpaid";

function statusOf(r: FinanceRecord): Filter {
  if (r.paidAmount >= r.totalDue) return "paid";
  if (r.paidAmount > 0) return "partial";
  return "unpaid";
}

export default function FinanceTable() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: records = [], isLoading } = useFinanceRecords();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [viewing, setViewing] = useState<FinanceRecord | null>(null);

  const deleteRecord = useMutation({
    mutationFn: (month: string) =>
      apiSend<FinanceRecord>(`/api/finance/${encodeURIComponent(month)}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.finance });
      toast.success("Billing record deleted.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const totalDue = useMemo(() => records.reduce((s, r) => s + r.totalDue, 0), [records]);
  const totalPaid = useMemo(() => records.reduce((s, r) => s + r.paidAmount, 0), [records]);
  const remaining = totalDue - totalPaid;

  const years = useMemo(
    () => [...new Set(records.map((r) => r.month.slice(0, 4)))].sort().reverse(),
    [records]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...records].sort((a, b) => b.month.localeCompare(a.month));
    const byStatus =
      filter === "all" ? sorted : sorted.filter((r) => statusOf(r) === filter);
    const byYear =
      yearFilter === "all"
        ? byStatus
        : byStatus.filter((r) => r.month.startsWith(yearFilter));
    if (!q) return byYear;
    return byYear.filter(
      (r) =>
        r.month.toLowerCase().includes(q) ||
        formatMoney(r.totalDue).includes(q) ||
        formatMoney(r.paidAmount).includes(q)
    );
  }, [records, filter, yearFilter, query]);

  const resetFilters = () => {
    setQuery("");
    setFilter("all");
    setYearFilter("all");
  };

  function exportCsv() {
    downloadCsv(
      "finance.csv",
      ["month", "rent_due", "utilities", "total_due", "paid", "outstanding", "status", "due_date"],
      visible.map((r) => [
        r.month,
        r.rentDue,
        r.waterElectricity,
        r.totalDue,
        r.paidAmount,
        Math.max(r.totalDue - r.paidAmount, 0),
        statusOf(r),
        r.dueDate,
      ])
    );
  }

  const monthlySeries = useMemo(() => {
    const sorted = [...records].sort((a, b) => a.month.localeCompare(b.month));
    return sorted.map((r) => ({
      label: new Date(`${r.month}-01`).toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      }),
      paid: r.paidAmount,
      due: r.totalDue,
    }));
  }, [records]);

  const paymentDonut = useMemo(() => {
    let paid = 0;
    let partial = 0;
    let unpaid = 0;
    for (const r of records) {
      if (r.paidAmount >= r.totalDue) paid += r.totalDue;
      else if (r.paidAmount > 0) partial += r.paidAmount;
      else unpaid += r.totalDue;
    }
    return [
      { label: "Paid", value: paid, color: "#15803d" },
      { label: "Partial", value: partial, color: "#d97706" },
      { label: "Unpaid", value: unpaid, color: "#b4532a" },
    ].filter((d) => d.value > 0);
  }, [records]);

  if (isLoading) {
    return <p className="py-6 text-sm text-taupe/70">Loading billing…</p>;
  }

  return (
    <div>
      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Card title="Collections over time">
          {monthlySeries.length > 0 ? (
            <AreaChart
              data={monthlySeries}
              series={[
                { key: "paid", name: "Collected", color: "#15803d" },
                { key: "due", name: "Billed", color: "#0e7490" },
              ]}
              formatValue={(n) => `$${new Intl.NumberFormat("en-US", { notation: "compact" }).format(n)}`}
            />
          ) : (
            <p className="text-sm text-taupe/70">No billing data yet.</p>
          )}
        </Card>
        <Card title="Collection status">
          {paymentDonut.length > 0 ? (
            <DonutChart
              data={paymentDonut}
              centerLabel="billed"
              size={190}
              thickness={26}
              formatValue={(n) => `$${new Intl.NumberFormat("en-US", { notation: "compact" }).format(n)}`}
            />
          ) : (
            <p className="text-sm text-taupe/70">No billing data yet.</p>
          )}
        </Card>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-stone-soft bg-white p-5 shadow-sm">
          <p className="text-sm text-taupe">Total billed</p>
          <p className="mt-1 text-2xl font-semibold text-ink">
            {formatMoney(totalDue)}
          </p>
        </div>
        <div className="rounded-xl border border-stone-soft bg-white p-5 shadow-sm">
          <p className="text-sm text-taupe">Collected</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-deep">
            {formatMoney(totalPaid)}
          </p>
        </div>
        <div className="rounded-xl border border-stone-soft bg-white p-5 shadow-sm">
          <p className="text-sm text-taupe">Outstanding</p>
          <p className="mt-1 text-2xl font-semibold text-rose-600">
            {formatMoney(Math.max(remaining, 0))}
          </p>
        </div>
      </div>

      <DataToolbar
        query={query}
        onQuery={setQuery}
        placeholder="Search months…"
        filter={filter}
        onFilter={(f) => setFilter(f as Filter)}
        filterOptions={[
          { value: "all", label: "All months" },
          { value: "paid", label: "Paid" },
          { value: "partial", label: "Partial" },
          { value: "unpaid", label: "Unpaid" },
        ]}
        onExport={exportCsv}
        onReset={resetFilters}
        extra={
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className={selectCls}
            aria-label="Filter by year"
          >
            <option value="all">All years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        }
      />

      {visible.length === 0 ? (
        <p className="text-sm text-taupe/70">No billing records match.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand text-xs uppercase tracking-wide text-taupe/70">
                <th className="py-2 pr-4 font-medium">Month</th>
                <th className="py-2 pr-4 font-medium">Due</th>
                <th className="py-2 pr-4 font-medium">Collected</th>
                <th className="py-2 pr-4 font-medium">Progress</th>
                <th className="py-2 pr-4 font-medium">Remaining</th>
                <th className="py-2 pr-4 font-medium">Record payment</th>
                <th className="py-2 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => {
                const pct = Math.round((r.paidAmount / r.totalDue) * 100);
                const left = r.totalDue - r.paidAmount;
                return (
                  <tr
                    key={r.month}
                    className="border-b border-sand/60 transition-colors last:border-0 hover:bg-sand/40"
                  >
                    <td className="py-3 pr-4 font-medium text-ink">{r.month}</td>
                    <td className="py-3 pr-4 text-taupe">
                      {formatMoney(r.totalDue)}
                    </td>
                    <td className="py-3 pr-4 text-taupe">
                      {formatMoney(r.paidAmount)}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 rounded-full bg-sand">
                          <div
                            className="h-2 rounded-full bg-emerald-deep"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs text-taupe/70">{pct}%</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      {left > 0 ? (
                        <span className="font-medium text-rose-600">
                          {formatMoney(left)}
                        </span>
                      ) : (
                        <span className="text-emerald-deep">Settled</span>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <PaymentForm month={r.month} remaining={left} />
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setViewing(r)}
                          className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink"
                        >
                          <EyeIcon width={12} height={12} />
                          View
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete the ${r.month} billing record?`)) {
                              deleteRecord.mutate(r.month);
                            }
                          }}
                          disabled={deleteRecord.isPending}
                          className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-rose-300 hover:text-rose-600"
                          aria-label={`Delete ${r.month} record`}
                        >
                          <TrashIcon width={12} height={12} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {viewing && (
        <DetailModal
          title={viewing.month}
          subtitle="Monthly billing record"
          onClose={() => setViewing(null)}
        >
          <div className="grid grid-cols-2 gap-x-6">
            <DetailRow label="Month">{viewing.month}</DetailRow>
            <DetailRow label="Due date">
              {new Date(viewing.dueDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </DetailRow>
            <DetailRow label="Rent">{formatMoney(viewing.rentDue)}</DetailRow>
            <DetailRow label="Water & electricity">
              {formatMoney(viewing.waterElectricity)}
            </DetailRow>
          </div>
          <DetailRow label="Total billed">{formatMoney(viewing.totalDue)}</DetailRow>
          <DetailRow label="Collected">{formatMoney(viewing.paidAmount)}</DetailRow>
          <DetailRow label="Outstanding">
            <span
              className={
                viewing.totalDue - viewing.paidAmount > 0
                  ? "font-medium text-rose-600"
                  : "text-emerald-deep"
              }
            >
              {formatMoney(Math.max(viewing.totalDue - viewing.paidAmount, 0))}
            </span>
          </DetailRow>
          <DetailRow label="Collection progress">
            <div className="flex items-center gap-2">
              <div className="h-2 w-40 rounded-full bg-sand">
                <div
                  className="h-2 rounded-full bg-emerald-deep"
                  style={{
                    width: `${Math.round((viewing.paidAmount / viewing.totalDue) * 100)}%`,
                  }}
                />
              </div>
              <span className="text-xs text-taupe/70">
                {Math.round((viewing.paidAmount / viewing.totalDue) * 100)}%
              </span>
            </div>
          </DetailRow>
        </DetailModal>
      )}
    </div>
  );
}
