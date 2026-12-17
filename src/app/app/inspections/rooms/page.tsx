import { requireUser } from "@/lib/auth";
import ChecklistView from "@/features/inspections/checklist-view";

export const dynamic = "force-dynamic";

export default async function RoomInspectionsPage() {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-6xl">
      <ChecklistView user={user} />
    </div>
  );
}
