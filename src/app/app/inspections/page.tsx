import { requireUser } from "@/lib/auth";
import InspectionsView from "@/features/inspections/inspections-view";

export const dynamic = "force-dynamic";

export default async function InspectionsPage() {
  const user = await requireUser();
  return <InspectionsView user={user} />;
}
