import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import Dashboard from "@/features/dashboard/dashboard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <Suspense fallback={<p className="py-10 text-center text-sm text-taupe/70">Loading dashboard…</p>}>
      <Dashboard user={user} />
    </Suspense>
  );
}
