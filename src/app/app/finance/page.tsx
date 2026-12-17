import { requireAdmin } from "@/lib/auth";
import { Card } from "@/components/ui";
import FinanceShell from "@/features/finance/finance-shell";
import FinanceTable from "@/features/finance/finance-table";

export const dynamic = "force-dynamic";

export default async function FinancePage() {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-6xl">
      <FinanceShell subtitle="Monthly billing, collections and outstanding balances">
        <Card title="Monthly billing">
          <FinanceTable />
        </Card>
      </FinanceShell>
    </div>
  );
}
