import { requireUser } from "@/lib/auth";
import InquiriesClient from "@/features/inquiries/inquiries-client";

export const dynamic = "force-dynamic";

export default async function InquiriesPage() {
  const user = await requireUser();
  const isAdmin = user.role === "super_admin";

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          {isAdmin ? "Inquiries" : `Inquiries · ${user.department ?? "My queue"}`}
        </h1>
        <p className="mt-1 text-sm text-taupe">
          {isAdmin
            ? "Tenant reports → super admin routes to a department → the manager assigns a worker → the worker inspects and reports → manager approves → super admin closes."
            : user.role === "department_manager"
              ? "Assign your team's workers, review their reports and send approved work to the super admin."
              : "Handle the inquiries assigned to you and send your reports to your manager."}
        </p>
      </div>

      <InquiriesClient user={user} />
    </div>
  );
}
