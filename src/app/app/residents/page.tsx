import { requireAdmin } from "@/lib/auth";
import { Card } from "@/components/ui";
import ResidentsShell from "@/features/residents/residents-shell";
import ResidentsTable from "@/features/residents/residents-table";

export const dynamic = "force-dynamic";

export default async function ResidentsPage() {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-6xl">
      <ResidentsShell subtitle="Manage residents, contacts and balances">
        <Card title="All residents">
          <ResidentsTable />
        </Card>
      </ResidentsShell>
    </div>
  );
}
