"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Inquiry, Resident, Unit } from "@/lib/types";
import DataToolbar, { selectCls } from "@/components/data-toolbar";
import { BarChart, DonutChart } from "@/components/charts";
import { Card, formatDate } from "@/components/ui";
import { downloadCsv } from "@/lib/csv";
import { apiSend } from "@/lib/api";
import { qk, useInquiries, useResidents, useUnits } from "@/lib/queries";
import { useToast } from "@/components/toast";
import DetailModal, { DetailRow } from "@/components/detail-modal";
import { EyeIcon, TrashIcon } from "@/components/icons";

export default function UnitsTable() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: units = [], isLoading } = useUnits();
  const { data: residents = [] } = useResidents();
  const { data: inquiries = [] } = useInquiries();

  const occupants = useMemo(() => {
    const map: Record<string, string> = {};
    for (const r of residents) {
      if (!map[r.unitId]) map[r.unitId] = `${r.firstName} ${r.lastName}`;
    }
    return map;
  }, [residents]);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [buildingFilter, setBuildingFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [viewing, setViewing] = useState<Unit | null>(null);

  const deleteUnit = useMutation({
    mutationFn: (id: string) => apiSend<Unit>(`/api/units/${id}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.units });
      toast.success("Unit deleted.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const buildings = useMemo(
    () => [...new Set(units.map((u) => u.building))].sort(),
    [units]
  );
  const types = useMemo(
    () => [...new Set(units.map((u) => u.type))].sort(),
    [units]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return units.filter((u) => {
      const occupant = occupants[u.id];
      if (buildingFilter !== "all" && u.building !== buildingFilter) return false;
      if (typeFilter !== "all" && u.type !== typeFilter) return false;
      if (filter === "occupied" && !occupant) return false;
      if (filter === "vacant" && occupant) return false;
      if (!q) return true;
      return (
        u.number.toLowerCase().includes(q) ||
        u.building.toLowerCase().includes(q) ||
        u.type.toLowerCase().includes(q) ||
        (occupant ?? "").toLowerCase().includes(q)
      );
    });
  }, [units, occupants, query, filter, buildingFilter, typeFilter]);

  const byBuilding = useMemo(
    () => [...new Set(visible.map((u) => u.building))].sort(),
    [visible]
  );

  const resetFilters = () => {
    setQuery("");
    setFilter("all");
    setBuildingFilter("all");
    setTypeFilter("all");
  };

  function exportCsv() {
    downloadCsv(
      "units.csv",
      ["unit", "building", "floor", "type", "area_m2", "status", "occupant"],
      visible.map((u) => [
        u.number,
        u.building,
        u.floor,
        u.type,
        u.squareMeters,
        occupants[u.id] ? "occupied" : "vacant",
        occupants[u.id] ?? "",
      ])
    );
  }

  const occupiedCount = units.filter((u) => occupants[u.id]).length;
  const vacantCount = units.length - occupiedCount;

  const occupancyDonut = [
    { label: "Occupied", value: occupiedCount, color: "#15803d" },
    { label: "Vacant", value: vacantCount, color: "#8a9a94" },
  ].filter((d) => d.value > 0);

  const buildingBars = useMemo(() => {
    return buildings.map((b) => {
      const bUnits = units.filter((u) => u.building === b);
      return {
        label: `Bldg ${b}`,
        values: [
          bUnits.filter((u) => occupants[u.id]).length,
          bUnits.filter((u) => !occupants[u.id]).length,
        ],
      };
    });
  }, [buildings, units, occupants]);

  if (isLoading) {
    return <p className="py-6 text-sm text-taupe/70">Loading units…</p>;
  }

  return (
    <div>
      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Card title="Occupancy">
          {occupancyDonut.length > 0 ? (
            <DonutChart
              data={occupancyDonut}
              centerLabel="units"
              size={180}
              thickness={24}
            />
          ) : (
            <p className="text-sm text-taupe/70">No units yet.</p>
          )}
        </Card>
        <Card title="Units by building">
          {buildingBars.length > 0 ? (
            <BarChart
              data={buildingBars}
              series={[
                { name: "Occupied", color: "#15803d" },
                { name: "Vacant", color: "#8a9a94" },
              ]}
            />
          ) : (
            <p className="text-sm text-taupe/70">No units yet.</p>
          )}
        </Card>
      </div>

      <DataToolbar
        query={query}
        onQuery={setQuery}
        placeholder="Search units, buildings, occupants…"
        filter={filter}
        onFilter={setFilter}
        filterOptions={[
          { value: "all", label: "All units" },
          { value: "occupied", label: "Occupied" },
          { value: "vacant", label: "Vacant" },
        ]}
        onExport={exportCsv}
        onReset={resetFilters}
        extra={
          <>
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
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className={selectCls}
              aria-label="Filter by unit type"
            >
              <option value="all">All types</option>
              {types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </>
        }
      />

      <div className="space-y-6">
        {byBuilding.map((building) => (
          <div key={building}>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-taupe/70">
              Building {building}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-sand text-xs uppercase tracking-wide text-taupe/70">
                    <th className="py-2 pr-4 font-medium">Unit</th>
                    <th className="py-2 pr-4 font-medium">Type</th>
                    <th className="py-2 pr-4 font-medium">Floor</th>
                    <th className="py-2 pr-4 font-medium">Area</th>
                    <th className="py-2 pr-4 font-medium">Status</th>
                    <th className="py-2 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {visible
                    .filter((u) => u.building === building)
                    .sort((a, b) => a.number.localeCompare(b.number))
                    .map((u) => {
                      const occupant = occupants[u.id];
                      return (
                        <tr
                          key={u.id}
                          className="border-b border-sand/60 transition-colors last:border-0 hover:bg-sand/40"
                        >
                          <td className="py-3 pr-4 font-medium text-ink">
                            {u.number}
                          </td>
                          <td className="py-3 pr-4 text-taupe">{u.type}</td>
                          <td className="py-3 pr-4 text-taupe">Floor {u.floor}</td>
                          <td className="py-3 pr-4 text-taupe">
                            {u.squareMeters} m²
                          </td>
                          <td className="py-3 pr-4">
                            {occupant ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                {occupant}
                              </span>
                            ) : (
                              <span className="inline-flex rounded-full bg-sand px-2.5 py-0.5 text-xs font-medium text-taupe">
                                Vacant
                              </span>
                            )}
                          </td>
                          <td className="py-3">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => setViewing(u)}
                                className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink"
                              >
                                <EyeIcon width={12} height={12} />
                                View
                              </button>
                              <button
                                onClick={() => {
                                  if (
                                    window.confirm(
                                      `Delete unit ${u.number} (Building ${u.building})?`
                                    )
                                  ) {
                                    deleteUnit.mutate(u.id);
                                  }
                                }}
                                disabled={deleteUnit.isPending}
                                className="inline-flex items-center gap-1 rounded-md border border-stone-soft px-2 py-1 text-xs font-medium text-taupe transition-colors hover:border-rose-300 hover:text-rose-600"
                                aria-label={`Delete unit ${u.number}`}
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
          </div>
        ))}
        {visible.length === 0 && (
          <p className="text-sm text-taupe/70">
            No units match your search.
          </p>
        )}
      </div>

      {viewing && <UnitDetail unit={viewing} residents={residents} inquiries={inquiries} onClose={() => setViewing(null)} />}
    </div>
  );
}

function UnitDetail({
  unit,
  residents,
  inquiries,
  onClose,
}: {
  unit: Unit;
  residents: Resident[];
  inquiries: Inquiry[];
  onClose: () => void;
}) {
  const occupants = residents.filter((r) => r.unitId === unit.id);
  const openInquiries = inquiries.filter(
    (i) => i.unitLabel === unit.number && i.status !== "resolved"
  );

  return (
    <DetailModal
      title={`Unit ${unit.number} · Building ${unit.building}`}
      subtitle={unit.type}
      onClose={onClose}
      wide
    >
      <div className="grid grid-cols-2 gap-x-6">
        <DetailRow label="Unit number">{unit.number}</DetailRow>
        <DetailRow label="Floor">Floor {unit.floor}</DetailRow>
        <DetailRow label="Type">{unit.type}</DetailRow>
        <DetailRow label="Area">{unit.squareMeters} m²</DetailRow>
        <DetailRow label="Status">
          {occupants.length > 0 ? "Occupied" : "Vacant"}
        </DetailRow>
        <DetailRow label="Reference">{unit.id}</DetailRow>
      </div>

      <DetailRow label="Current occupants">
        {occupants.length === 0 ? (
          <span className="text-taupe">No resident assigned</span>
        ) : (
          <ul className="space-y-2">
            {occupants.filter(r => !r.moveOutDate).map((r) => (
              <li key={r.id} className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-emerald-800">
                    {r.firstName} {r.lastName}
                  </p>
                  <span className="text-[10px] font-medium text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded-full">Current</span>
                </div>
                <p className="text-xs text-emerald-700">
                  {r.email} · {r.phone}
                </p>
                {r.moveInDate && (
                  <p className="mt-1 text-[11px] text-emerald-600">
                    Moved in {new Date(r.moveInDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                )}
              </li>
            ))}
            {occupants.filter(r => !r.moveOutDate).length === 0 && (
              <li className="text-sm text-taupe">No current residents</li>
            )}
          </ul>
        )}
      </DetailRow>

      {occupants.some(r => r.moveOutDate) && (
        <DetailRow label="Occupancy history">
          <div className="relative">
            <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-stone-soft" />
            <ul className="space-y-3">
              {[...occupants]
                .filter(r => r.moveOutDate)
                .sort((a, b) => (b.moveOutDate ?? '').localeCompare(a.moveOutDate ?? ''))
                .map((r) => (
                  <li key={r.id} className="relative pl-8">
                    <span className="absolute left-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-stone-soft bg-white" />
                    <div className="rounded-lg bg-sand/60 px-3 py-2">
                      <p className="font-medium text-ink">
                        {r.firstName} {r.lastName}
                      </p>
                      <p className="text-xs text-taupe">
                        {r.moveInDate && `Moved in ${new Date(r.moveInDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`}
                        {r.moveInDate && r.moveOutDate && ' → '}
                        {r.moveOutDate && `Moved out ${new Date(r.moveOutDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`}
                      </p>
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        </DetailRow>
      )}

      <DetailRow label="Open inquiries">
        {openInquiries.length === 0 ? (
          <span className="text-taupe">No open inquiries for this unit</span>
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
