import { requireUser } from "@/lib/auth";
import DepartmentsView from "@/features/departments/departments-view";

export const dynamic = "force-dynamic";

export default async function DepartmentsPage() {
  const user = await requireUser();

  return (
    <DepartmentsView
      isAdmin={user.role === "super_admin"}
      department={user.department}
    />
  );
}
