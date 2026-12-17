import { requireAdmin } from "@/lib/auth";
import { Card } from "@/components/ui";
import UnitsShell from "@/features/units/units-shell";
import UnitsTable from "@/features/units/units-table";

export const dynamic = "force-dynamic";

export default async function UnitsPage() {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-6xl">
      <UnitsShell title="Units" subtitle="Manage units, occupancy and types">
        <Card title="All units">
          <UnitsTable />
        </Card>
      </UnitsShell>
    </div>
  );
}
