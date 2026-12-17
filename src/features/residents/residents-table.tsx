"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Inquiry, Resident, Unit } from "@/lib/types";
import DataToolbar, { selectCls } from "@/components/data-toolbar";
import BalanceEditor from "@/features/residents/balance-editor";
import { BarChart, DonutChart } from "@/components/charts";
import { Card, formatDate, formatMoney, inputCls } from "@/components/ui";
import { downloadCsv } from "@/lib/csv";
import { apiSend } from "@/lib/api";
import { qk, useInquiries, useResidents, useUnits } from "@/lib/queries";
import DetailModal, { DetailRow } from "@/components/detail-modal";
import { EyeIcon, PencilIcon, TrashIcon } from "@/components/icons";
import { useToast } from "@/components/toast";
import AvatarUpload from "@/components/avatar-upload";

export default function ResidentsTable() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: residents = [], isLoading } = useResidents();
  const { data: units = [] } = useUnits();
  const { data: inquiries = [] } = useInquiries();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [buildingFilter, setBuildingFilter] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);

  const deleteResident = useMutation({
    mutationFn: (id: string) => apiSend<Resident>(`/api/residents/${id}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.residents });
      queryClient.invalidateQueries({ queryKey: qk.units });
      toast.success("Resident deleted.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const unitByNumber = useMemo(
    () => new Map(units.map((u) => [u.id, u.number])),
    [units]
  );
  const buildingByUnit = useMemo(
    () => new Map(units.map((u) => [u.id, u.building])),
    [units]
  );
  const buildings = useMemo(
    () => [...new Set(units.map((u) => u.building))].sort(),
    [units]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return residents.filter((r) => {
      if (buildingFilter !== "all" && buildingByUnit.get(r.unitId) !== buildingFilter) {
        return false;
      }
      if (filter === "owing" && r.balance <= 0) return false;
      if (filter === "settled" && r.balance > 0) return false;
      if (!q) return true;
      const unit = unitByNumber.get(r.unitId) ?? r.unitId;
      return (
        r.firstName.toLowerCase().includes(q) ||
        r.lastName.toLowerCase().includes(q) ||
        `${r.firstName} ${r.lastName}`.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        unit.toLowerCase().includes(q) ||
        r.emergencyContact.name.toLowerCase().includes(q)
      );
    });
  }, [residents, query, filter, unitByNumber, buildingFilter, buildingByUnit]);

  const resetFilters = () => {
    setQuery("");
    setFilter("all");
    setBuildingFilter("all");
  };

  function exportCsv() {
    downloadCsv(
      "residents.csv",
      ["first_name", "last_name", "email", "phone", "unit", "emergency_contact", "emergency_phone", "balance"],
      visible.map((r) => [
        r.firstName,
        r.lastName,
        r.email,
        r.phone,
        unitByNumber.get(r.unitId) ?? r.unitId,
        r.emergencyContact.name,
        r.emergencyContact.phone,
        r.balance,
      ])
    );
  }

  const owing = residents.filter((r) => r.balance > 0).length;
  const settled = residents.length - owing;

  const balanceDonut = [
    { label: "With balance", value: owing, color: "#b4532a" },
    { label: "Settled", value: settled, color: "#15803d" },
  ].filter((d) => d.value > 0);

  const byBuildingBars = useMemo(() => {
    return buildings.map((b) => ({
      label: `Bldg ${b}`,
      values: [
        residents.filter(
          (r) => buildingByUnit.get(r.unitId) === b && r.balance > 0
        ).length,
        residents.filter(
          (r) => buildingByUnit.get(r.unitId) === b && r.balance <= 0
        ).length,
      ],
    }));
  }, [buildings, residents, buildingByUnit]);

  if (isLoading) {
    return <p className="py-6 text-sm text-taupe/70">Loading residents…</p>;
  }

  return (
    <div>
      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Card title="Balance status">
          {balanceDonut.length > 0 ? (
            <DonutChart
              data={balanceDonut}
              centerLabel="residents"
              size={180}
              thickness={24}
            />
          ) : (
            <p className="text-sm text-taupe/70">No residents yet.</p>
          )}
        </Card>
        <Card title="Residents by building">
          {byBuildingBars.length > 0 ? (
            <BarChart
              data={byBuildingBars}
              series={[
                { name: "With balance", color: "#b4532a" },
                { name: "Settled", color: "#15803d" },
              ]}
            />
          ) : (
            <p className="text-sm text-taupe/70">No residents yet.</p>
          )}
        </Card>
      </div>

      <DataToolbar
        query={query}
        onQuery={setQuery}
        placeholder="Search residents, units, contacts…"
        filter={filter}
        onFilter={setFilter}
        filterOptions={[
          { value: "all", label: "All residents" },
          { value: "owing", label: "With balance" },
          { value: "settled", label: "Settled" },
        ]}
        onExport={exportCsv}
        onReset={resetFilters}
        extra={
          <select
            value={buildingFilter}
            onChange={(e) => setBuildingFilter(e.target.value)}
            className={selectCls}
            aria-label="Filter by building"
          >
            <option value="all">All buildings</option>
            {buildings.map((b) => (
              <option key={b} value={b}>
                Building {b}
              </option>
            ))}
          </select>
        }
      />

      {visible.length === 0 ? (
        <p className="text-sm text-taupe/70">
          No residents match your search.
        </p>
      ) : (
        <>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand text-xs uppercase tracking-wide text-taupe/70">
                <th className="py-2 pr-4 font-medium">Name</th>
                <th className="py-2 pr-4 font-medium">Email</th>
                <th className="py-2 pr-4 font-medium">Phone</th>
                <th className="py-2 pr-4 font-medium">Unit</th>
                <th className="py-2 pr-4 font-medium">Emergency contact</th>
                <th className="py-2 pr-4 font-medium">Balance</th>
                <th className="py-2 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <ResidentRow
                  key={r.id}
                  resident={r}
                  units={units}
                  unitByNumber={unitByNumber}
                  editing={editingId === r.id}
                  onEdit={() => setEditingId(editingId === r.id ? null : r.id)}
                  onView={() => setViewingId(r.id)}
                  onDelete={() => {
                    if (
                      window.confirm(
                        `Delete ${r.firstName} ${r.lastName}? This removes them from unit ${unitByNumber.get(r.unitId) ?? r.unitId}.`
                      )
                    ) {
                      deleteResident.mutate(r.id);
                    }
                  }}
                />
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      {viewingId && (
        <ResidentDetail
          resident={residents.find((r) => r.id === viewingId)}
          units={units}
          inquiries={inquiries}
          onClose={() => setViewingId(null)}
        />
      )}
    </div>
  );
}

function ResidentRow({
  resident,
  units,
  unitByNumber,
  editing,
  onEdit,
  onView,
  onDelete,
}: {
  resident: Resident;
  units: Unit[];
  unitByNumber: Map<string, string>;
  editing: boolean;
  onEdit: () => void;
  onView: () => void;
  onDelete: () => void;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [photo, setPhoto] = useState<string | null>(resident.photo ?? null);
  const update = useMutation({
    mutationFn: (patch: Record<string, unknown>) =>
      apiSend<Resident>(`/api/residents/${resident.id}`, "PATCH", patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.residents });
      queryClient.invalidateQueries({ queryKey: qk.units });
      toast.success("Resident updated.");
      onEdit();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    update.mutate({
      firstName: form.get("firstName"),
      lastName: form.get("lastName"),
      email: form.get("email"),
      phone: form.get("phone"),
      unitId: form.get("unitId"),
      photo,
      emergencyContact: {
        name: form.get("emergencyName"),
        phone: form.get("emergencyPhone"),
      },
    });
  }

  if (editing) {
    return (
      <tr className="border-b border-gold/30 bg-gold/5">
        <td colSpan={7} className="px-2 py-4">
          <form
            onSubmit={save}
            className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-6"
          >
            <div className="sm:col-span-3 lg:col-span-6">
              <span className="text-xs font-medium text-taupe">Photo</span>
              <div className="mt-1">
                <AvatarUpload value={photo} onChange={setPhoto} />
              </div>
            </div>
            <label className="text-xs font-medium text-taupe">
              First name
              <input name="firstName" required defaultValue={resident.firstName} className={inputCls} />
            </label>
            <label className="text-xs font-medium text-taupe">
              Last name
              <input name="lastName" required defaultValue={resident.lastName} className={inputCls} />
            </label>
            <label className="text-xs font-medium text-taupe">
              Email
              <input name="email" type="email" required defaultValue={resident.email} className={inputCls} />
            </label>
            <label className="text-xs font-medium text-taupe">
              Phone
              <input name="phone" required defaultValue={resident.phone} className={inputCls} />
            </label>
            <label className="text-xs font-medium text-taupe">
              Unit
              <select name="unitId" required defaultValue={resident.unitId} className={inputCls}>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.number} ({u.type})
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-taupe">
              Emergency contact
              <span className="flex gap-1">
                <input name="emergencyName" required defaultValue={resident.emergencyContact.name} className={inputCls} placeholder="Name" />
                <input name="emergencyPhone" required defaultValue={resident.emergencyContact.phone} className={inputCls} placeholder="Phone" />
              </span>
            </label>
            <div className="flex items-end gap-2 sm:col-span-3 lg:col-span-6">
              <button
                type="submit"
                disabled={update.isPending}
                className="rounded-lg bg-gradient-to-b from-gold to-gold-strong px-4 py-2 text-sm font-semibold text-[#ffffff] shadow-sm shadow-gold-strong/30 transition-all hover:brightness-110 disabled:opacity-50"
              >
                {update.isPending ? "Saving…" : "Save changes"}
              </button>
              <button
                type="button"
                onClick={onEdit}
                className="rounded-lg border border-stone-soft bg-white px-4 py-2 text-sm font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink"
              >
                Cancel
              </button>
            </div>
          </form>
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-b border-sand/60 transition-colors last:border-0 hover:bg-sand/40">
      <td className="py-3 pr-4 font-medium text-ink">
        <span className="flex items-center gap-2.5">
          {resident.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resident.photo}
              alt=""
              className="h-8 w-8 rounded-full border border-stone-soft object-cover"
            />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand text-xs font-semibold text-taupe">
              {resident.firstName[0]}
              {resident.lastName[0]}
            </span>
          )}
          {resident.firstName} {resident.lastName}
        </span>
      </td>
      <td className="py-3 pr-4 text-taupe">{resident.email}</td>
      <td className="py-3 pr-4 text-taupe">{resident.phone}</td>
      <td className="py-3 pr-4 text-taupe">
        Unit {unitByNumber.get(resident.unitId) ?? resident.unitId}
      </td>
      <td className="py-3 pr-4 text-taupe">
        <span className="block">{resident.emergencyContact.name}</span>
        <span className="text-xs text-taupe/70">
          {resident.emergencyContact.phone}
        </span>
      </td>
      <td className="py-3 pr-4">
        <BalanceEditor residentId={resident.id} balance={resident.balance} />
      </td>
      <td className="py-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={onView}
            className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink"
          >
            <EyeIcon width={12} height={12} />
            View
          </button>
          <button
            onClick={onEdit}
            className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink"
          >
            <PencilIcon width={12} height={12} />
            Edit
          </button>
          <button
            onClick={onDelete}
            className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-rose-300 hover:text-rose-600"
            aria-label={`Delete ${resident.firstName} ${resident.lastName}`}
          >
            <TrashIcon width={12} height={12} />
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}

function ResidentDetail({
  resident,
  units,
  inquiries,
  onClose,
}: {
  resident: Resident | undefined;
  units: Unit[];
  inquiries: Inquiry[];
  onClose: () => void;
}) {
  if (!resident) return null;
  const unit = units.find((u) => u.id === resident.unitId);
  const unitLabel = unit ? `Unit ${unit.number} · Building ${unit.building}` : resident.unitId;
  const openInquiries = inquiries.filter(
    (i) => i.unitLabel === unit?.number && i.status !== "resolved"
  );

  return (
    <DetailModal
      title={`${resident.firstName} ${resident.lastName}`}
      subtitle={resident.email}
      onClose={onClose}
    >
      {resident.photo && (
        <div className="mb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resident.photo}
            alt={`${resident.firstName} ${resident.lastName}`}
            className="h-20 w-20 rounded-full border border-stone-soft object-cover shadow-sm"
          />
        </div>
      )}
      <div className="grid grid-cols-2 gap-x-6">
        <DetailRow label="Name">
          {resident.firstName} {resident.lastName}
        </DetailRow>
        <DetailRow label="Unit">{unitLabel}</DetailRow>
        <DetailRow label="Email">{resident.email}</DetailRow>
        <DetailRow label="Phone">{resident.phone}</DetailRow>
        <DetailRow label="Balance">
          <span className={resident.balance > 0 ? "text-rose-600" : "text-emerald-deep"}>
            {formatMoney(resident.balance)}
          </span>
        </DetailRow>
        <DetailRow label="Reference">{resident.id}</DetailRow>
      </div>
      <DetailRow label="Emergency contact">
        <p>{resident.emergencyContact.name}</p>
        <p className="text-xs text-taupe">{resident.emergencyContact.phone}</p>
      </DetailRow>
      <DetailRow label="Open inquiries">
        {openInquiries.length === 0 ? (
          <span className="text-taupe">No open inquiries</span>
        ) : (
          <ul className="space-y-1.5">
            {openInquiries.map((i) => (
              <li key={i.id} className="text-sm">
                <span className="font-medium">{i.title}</span>
                <span className="text-xs text-taupe/70">
                  {" "}
                  {i.status.replace("_", " ")} · {formatDate(i.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </DetailRow>
    </DetailModal>
  );
}
