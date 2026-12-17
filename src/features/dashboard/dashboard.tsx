"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Card,
  StatCard,
  btnPrimary,
  formatDate,
  formatMoney,
} from "@/components/ui";
import { AreaChart, BarChart, DonutChart } from "@/components/charts";
import { InboxIcon, WrenchIcon } from "@/components/icons";
import {
  useFinanceRecords,
  useInquiries,
  useMaintenanceRequests,
  useResidents,
  useRoomInspections,
  useUnits,
} from "@/lib/queries";
import type {
  FinanceRecord,
  Inquiry,
  MaintenanceRequest,
  Resident,
  RoomInspection,
  Unit,
} from "@/lib/types";
import type { Session } from "@/lib/auth";

const STATUS_COLORS: Record<string, string> = {
  submitted: "#b4532a",
  assigned: "#0e7490",
  inspecting: "#d9a03e",
  report_submitted: "#15803d",
  awaiting_approval: "#d97706",
  resolved: "#15803d",
};

type Range = "3" | "6" | "12" | "all";

export default function Dashboard({ user }: { user: Session }) {
  const searchParams = useSearchParams();
  const rangeParam = searchParams.get("range");
  const buildingParam = searchParams.get("building");

  const { data: units = [], isLoading: loadingUnits } = useUnits();
  const { data: residents = [] } = useResidents();
  const { data: requests = [] } = useMaintenanceRequests();
  const { data: finance = [] } = useFinanceRecords();
  const { data: inquiries = [] } = useInquiries();
  const { data: roomInspections = [] } = useRoomInspections();

  if (user.role !== "super_admin") {
    return (
      <DepartmentDashboard
        user={user}
        inquiries={inquiries}
        requests={requests}
      />
    );
  }

  const range: Range =
    rangeParam === "all" || rangeParam === "3" || rangeParam === "12"
      ? rangeParam
      : "6";

  const buildings = [...new Set(units.map((u) => u.building))].sort();
  const building =
    buildingParam && buildings.includes(buildingParam) ? buildingParam : "all";

  if (loadingUnits) {
    return <p className="py-10 text-center text-sm text-taupe/70">Loading dashboard…</p>;
  }

  return (
    <AdminDashboard
      range={range}
      building={building}
      buildings={buildings}
      units={units}
      residents={residents}
      requests={requests}
      finance={finance}
      inquiries={inquiries}
      roomInspections={roomInspections}
    />
  );
}

function FilterChips({
  range,
  building,
  buildings,
}: {
  range: Range;
  building: string;
  buildings: string[];
}) {
  const href = (nextRange: Range, nextBuilding: string) => {
    const qs = new URLSearchParams();
    if (nextRange !== "6") qs.set("range", nextRange);
    if (nextBuilding !== "all") qs.set("building", nextBuilding);
    const s = qs.toString();
    return s ? `/app?${s}` : "/app";
  };

  const chip = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
      active
        ? "bg-ink text-gold-light"
        : "bg-white text-taupe ring-1 ring-stone-soft hover:bg-sand/60"
    }`;

  return (
    <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-taupe">Range</span>
        {(
          [
            ["3", "3 months"],
            ["6", "6 months"],
            ["12", "12 months"],
            ["all", "All"],
          ] as [Range, string][]
        ).map(([value, label]) => (
          <Link key={value} href={href(value, building)} className={chip(range === value)}>
            {label}
          </Link>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-taupe">Building</span>
        <Link href={href(range, "all")} className={chip(building === "all")}>
          All
        </Link>
        {buildings.map((b) => (
          <Link key={b} href={href(range, b)} className={chip(building === b)}>
            {b}
          </Link>
        ))}
      </div>
      {(range !== "6" || building !== "all") && (
        <Link
          href="/app"
          className="rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
        >
          Reset filters
        </Link>
      )}
    </div>
  );
}

function AdminDashboard({
  range,
  building,
  buildings,
  units,
  residents,
  requests,
  finance,
  inquiries,
  roomInspections,
}: {
  range: Range;
  building: string;
  buildings: string[];
  units: Unit[];
  residents: Resident[];
  requests: MaintenanceRequest[];
  finance: FinanceRecord[];
  inquiries: Inquiry[];
  roomInspections: RoomInspection[];
}) {
  const visibleUnits =
    building === "all" ? units : units.filter((u) => u.building === building);
  const unitIds = new Set(visibleUnits.map((u) => u.id));
  const buildingResidents = residents.filter((r) => unitIds.has(r.unitId));

  const occupiedUnitIds = new Set(residents.map((r) => r.unitId));
  const vacantCount = visibleUnits.filter((u) => !occupiedUnitIds.has(u.id)).length;
  const occupiedCount = visibleUnits.length - vacantCount;

  const openRequests = requests.filter((r) => r.status === "open").length;
  const inProgress = requests.filter((r) => r.status === "in_progress").length;
  const awaitingApproval = requests.filter(
    (r) => r.status === "awaiting_approval"
  );
  const openInquiries = inquiries.filter((i) => i.status !== "resolved").length;
  const awaiting = inquiries.filter((i) => i.status === "submitted").length;
  const inquiryFinalApprovals = inquiries.filter(
    (i) => i.status === "awaiting_approval"
  ).length;

  const currentMonth = finance[finance.length - 1];
  const collectionRate = currentMonth
    ? Math.round((currentMonth.paidAmount / currentMonth.totalDue) * 100)
    : 0;



  const months = [...finance].sort((a, b) => a.month.localeCompare(b.month));
  const slicedMonths = range === "all" ? months : months.slice(-Number(range));
  const areaData = slicedMonths.map((m) => ({
    label: new Date(`${m.month}-01`).toLocaleDateString("en-US", { month: "short" }),
    paid: m.paidAmount,
    due: m.totalDue,
  }));

  const mStatuses = ["open", "in_progress", "awaiting_department", "awaiting_approval", "resolved", "closed"];
  const mCounts = mStatuses.map((s) => requests.filter((r) => r.status === s).length);
  const barData = mStatuses.map((s, i) => ({
    label: s.replace("_", " "),
    values: [mCounts[i]],
  }));

  const inquirySegments = ["submitted", "assigned", "inspecting", "report_submitted", "awaiting_approval", "resolved"]
    .map((s) => ({
      label: s.replace("_", " "),
      value: inquiries.filter((i) => i.status === s).length,
      color: STATUS_COLORS[s],
    }))
    .filter((s) => s.value > 0);

  const activity = [
    ...inquiries.map((i) => ({
      id: i.id,
      title: i.title,
      meta: i.tenantName,
      date: i.createdAt,
      type: "inquiry" as const,
      status: i.status,
    })),
    ...requests.map((r) => ({
      id: r.id,
      title: r.title,
      meta: "Maintenance",
      date: r.createdAt,
      type: "maintenance" as const,
      status: r.status,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const visibleBuildings = building === "all" ? buildings : [building];
  const byBuilding = visibleBuildings.map((b) => {
    const bUnits = units.filter((u) => u.building === b);
    const occ = bUnits.filter((u) => occupiedUnitIds.has(u.id)).length;
    return { building: b, total: bUnits.length, occupied: occ };
  });



  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-taupe">
            Live overview of your building&apos;s operations
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/app/inquiries" className={btnPrimary}>
            Review inquiries
          </Link>
          <Link
            href="/app/maintenance"
            className="rounded-lg border border-stone-soft bg-white px-4 py-2 text-sm font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink"
          >
            New maintenance request
          </Link>
        </div>
      </div>

      <FilterChips range={range} building={building} buildings={buildings} />

      {awaitingApproval.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
            <WrenchIcon width={17} height={17} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-orange-800">
              {awaitingApproval.length}{" "}
              {awaitingApproval.length === 1
                ? "maintenance task"
                : "maintenance tasks"}{" "}
              completed and awaiting approval
            </p>
            <p className="text-xs text-orange-600/80">
              {awaitingApproval.map((r) => r.title).join(", ")}
            </p>
          </div>
          <Link
            href="/app/maintenance?pending=1"
            className="rounded-lg border border-orange-300 bg-white px-3 py-1.5 text-xs font-medium text-orange-700 transition-colors hover:bg-orange-100"
          >
            Review approvals
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Total units" value={visibleUnits.length} hint={`${vacantCount} vacant`} />
        <StatCard
          label="Residents"
          value={buildingResidents.length}
          hint={`${occupiedCount} units occupied`}
          accent="bg-emerald-deep"
        />
        <StatCard
          label="Maintenance open"
          value={openRequests + inProgress}
          hint={`${openRequests} open · ${inProgress} in progress · ${awaitingApproval.length} awaiting your final approval`}
          accent="bg-amber-500"
        />
        <StatCard
          label="Open inquiries"
          value={openInquiries}
          hint={`${awaiting} awaiting assignment · ${inquiryFinalApprovals} awaiting final approval`}
          accent="bg-gold"
        />
        <StatCard
          label="Collection rate"
          value={`${collectionRate}%`}
          hint={currentMonth ? `of ${currentMonth.month}` : "no data"}
          accent="bg-gold-light"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card
            title="Collections over time"
            action={
              currentMonth ? (
                <span className="text-xs text-taupe/70">
                  {formatMoney(currentMonth.paidAmount)} collected in{" "}
                  {currentMonth.month}
                </span>
              ) : undefined
            }
          >
            {areaData.length > 0 ? (
              <AreaChart
                data={areaData}
                series={[
                  { key: "paid", name: "Collected", color: "#15803d" },
                  { key: "due", name: "Billed", color: "#0e7490" },
                ]}
                formatValue={(n) => `$${new Intl.NumberFormat("en-US", { notation: "compact" }).format(n)}`}
              />
            ) : (
              <p className="text-sm text-taupe/70">No finance data yet.</p>
            )}
          </Card>
        </div>

        <Card title="Occupancy">
          <DonutChart
            data={[
              { label: "Occupied", value: occupiedCount, color: "#15803d" },
              { label: "Vacant", value: vacantCount, color: "#cfe0da" },
            ]}
            centerLabel="units"
          />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card
          title="Maintenance by status"
          action={
            <Link
              href="/app/maintenance"
              className="text-xs font-medium text-emerald-deep hover:text-emerald-light"
            >
              View all →
            </Link>
          }
        >
          <BarChart
            data={barData}
            series={[{ name: "Requests", color: "#0e7490" }]}
          />
        </Card>

        <Card
          title="Inquiries by status"
          action={
            <Link
              href="/app/inquiries"
              className="text-xs font-medium text-emerald-deep hover:text-emerald-light"
            >
              View all →
            </Link>
          }
        >
          {inquirySegments.length > 0 ? (
            <DonutChart
              data={inquirySegments}
              centerLabel="inquiries"
              size={160}
              thickness={22}
            />
          ) : (
            <p className="text-sm text-taupe/70">No inquiries yet.</p>
          )}
        </Card>

        <Card title="Recent activity">
          <ul className="divide-y divide-sand">
            {activity.map((a) => (
              <li key={`${a.type}-${a.id}`} className="flex items-start gap-3 py-3">
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                    a.type === "inquiry"
                      ? "bg-[#e0f2f6] text-gold-strong"
                      : "bg-[#e6f4ee] text-emerald-deep"
                  }`}
                >
                  {a.type === "inquiry" ? (
                    <InboxIcon width={14} height={14} />
                  ) : (
                    <WrenchIcon width={14} height={14} />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {a.title}
                  </p>
                  <p className="text-xs text-taupe/70">
                    {a.meta} · {formatDate(a.date)}
                  </p>
                </div>
                <span className="ml-auto shrink-0 rounded-full bg-sand px-2 py-0.5 text-[10px] font-medium capitalize text-taupe">
                  {a.status.replace("_", " ")}
                </span>
              </li>
            ))}
            {activity.length === 0 && (
              <li className="py-3 text-sm text-taupe/70">Nothing yet.</li>
            )}
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Occupancy by building">
          <div className="space-y-4">
            {byBuilding.map((b) => {
              const pct = b.total ? Math.round((b.occupied / b.total) * 100) : 0;
              return (
                <div key={b.building}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium text-ink">Building {b.building}</span>
                    <span className="text-taupe">
                      {b.occupied}/{b.total} occupied
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-sand">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-gold to-emerald-deep"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <p className="pt-1 text-xs text-taupe/70">
              {residents.length} residents across {units.length} units in{" "}
              {buildings.length} building{buildings.length > 1 ? "s" : ""}
            </p>
          </div>
        </Card>

        <Card title="Room inspections" action={<Link href="/app/inspections/rooms" className="text-xs font-medium text-emerald-deep hover:text-emerald-light">View all →</Link>}>
          {roomInspections.length > 0 ? (
            <div className="space-y-3">
              {(() => {
                const completed = roomInspections.filter((i) => i.status === "completed").length;
                const inProgress = roomInspections.filter((i) => i.status === "in_progress").length;
                const pending = roomInspections.filter((i) => i.status === "pending").length;
                return (
                  <>
                    <div className="flex items-center gap-6">
                      <div>
                        <p className="text-3xl font-bold text-ink">{roomInspections.length}</p>
                        <p className="text-xs text-taupe">total checklists</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">{completed} completed</span>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">{inProgress} in progress</span>
                        {pending > 0 && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">{pending} pending</span>}
                      </div>
                    </div>
                    {[...roomInspections].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3).map((i) => {
                      const unit = units.find((u) => u.id === i.unitId);
                      const done = i.items.filter((it) => it.status !== "pending").length;
                      const pct = i.items.length ? Math.round((done / i.items.length) * 100) : 0;
                      return (
                        <div key={i.id} className="flex items-center gap-3 rounded-lg bg-sand/60 px-3 py-2">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-ink">{i.building} / Unit {unit?.number ?? i.id}</p>
                            <p className="text-xs text-taupe/70">{i.frequency} · {done}/{i.items.length} departments</p>
                          </div>
                          <div className="h-1.5 w-16 rounded-full bg-sand">
                            <div className="h-1.5 rounded-full bg-gradient-to-r from-emerald-deep to-emerald-light" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </>
                );
              })()}
            </div>
          ) : (
            <p className="text-sm text-taupe/70">No room inspections yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

function DepartmentDashboard({
  user,
  inquiries,
  requests,
}: {
  user: Session;
  inquiries: Inquiry[];
  requests: MaintenanceRequest[];
}) {
  const team = user.department ?? "Your team";
  const teamInquiries = inquiries.filter((i) => i.department === team);
  const teamRequests = requests.filter((r) => r.department === team);
  const isManager = user.role === "department_manager";

  const open = teamInquiries.filter((i) => i.status !== "resolved").length;
  const reportsReady = teamInquiries.filter((i) => i.status === "report_submitted").length;
  const resolved = teamInquiries.filter((i) => i.status === "resolved").length;
  const awaitingDeptApproval = teamRequests.filter(
    (r) => r.status === "awaiting_department"
  ).length;
  const myTasks = teamRequests.filter(
    (r) => r.assigneeId === user.id && r.status !== "closed" && r.status !== "resolved"
  ).length;
  const myInquiries = teamInquiries.filter(
    (i) => i.assigneeId === user.id && i.status !== "resolved"
  ).length;

  const segments = ["submitted", "assigned", "inspecting", "report_submitted", "awaiting_approval", "resolved"]
    .map((s) => ({
      label: s.replace("_", " "),
      value: teamInquiries.filter((i) => i.status === s).length,
      color: STATUS_COLORS[s],
    }))
    .filter((s) => s.value > 0);

  const recent = [...teamInquiries]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {team} dashboard
          </h1>
          <p className="mt-1 text-sm text-taupe">
            Your team&apos;s assigned inquiries, at a glance
          </p>
        </div>
        <Link href="/app/inquiries" className={btnPrimary}>
          Update my queue
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Open inquiries" value={open} accent="bg-gold" />
        <StatCard
          label={isManager ? "Workers done - review" : "Assigned to you"}
          value={isManager ? awaitingDeptApproval : myInquiries}
          hint={isManager ? "maintenance awaiting your approval" : "inquiries to handle"}
          accent="bg-gold-light"
        />
        <StatCard
          label={isManager ? "Reports ready" : "My maintenance tasks"}
          value={isManager ? reportsReady : myTasks}
          hint={isManager ? "awaiting your approval" : "assigned maintenance"}
          accent="bg-emerald-light"
        />
        <StatCard
          label="Resolved"
          value={resolved}
          accent="bg-emerald-deep"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Your inquiries by status">
          {segments.length > 0 ? (
            <DonutChart
              data={segments}
              centerLabel="inquiries"
              size={170}
              thickness={24}
            />
          ) : (
            <p className="text-sm text-taupe/70">
              No inquiries assigned to {team} yet.
            </p>
          )}
        </Card>

        <Card title="Recently assigned">
          <ul className="divide-y divide-sand">
            {recent.map((i) => (
              <li key={i.id} className="flex items-start gap-3 py-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#e0f2f6] text-gold-strong">
                  <InboxIcon width={14} height={14} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {i.title}
                  </p>
                  <p className="text-xs text-taupe/70">
                    {i.tenantName} · Unit {i.unitLabel} · {formatDate(i.createdAt)}
                  </p>
                </div>
                <span className="ml-auto shrink-0 rounded-full bg-sand px-2 py-0.5 text-[10px] font-medium capitalize text-taupe">
                  {i.status.replace("_", " ")}
                </span>
              </li>
            ))}
            {recent.length === 0 && (
              <li className="py-3 text-sm text-taupe/70">
                Nothing assigned to {team} yet.
              </li>
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}
