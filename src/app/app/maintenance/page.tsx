import { requireUser } from "@/lib/auth";
import { Card } from "@/components/ui";
import MaintenanceShell from "@/features/maintenance/maintenance-shell";
import MaintenanceList from "@/features/maintenance/maintenance-list";

export const dynamic = "force-dynamic";

export default async function MaintenancePage() {
  const user = await requireUser();
  const isAdmin = user.role === "super_admin";

  const subtitle = isAdmin
    ? "Open → worker → department approval → your final approval"
    : user.role === "department_manager"
      ? "Assign your workers and approve their completed work"
      : "Work through the tasks assigned to you";

  return (
    <div className="mx-auto max-w-6xl">
      <MaintenanceShell subtitle={subtitle} user={user}>
        <Card title={isAdmin ? "Requests" : "My department's requests"}>
          <MaintenanceList user={user} />
        </Card>
      </MaintenanceShell>
    </div>
  );
}
