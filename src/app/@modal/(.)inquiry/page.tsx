import { getDepartments, getUnits } from "@/lib/db";
import InquiryModal from "@/features/inquiries/inquiry-modal";

export const dynamic = "force-dynamic";

export default function InterceptedInquiryPage() {
  const units = getUnits();
  const departments = getDepartments().map((d) => d.name);
  return <InquiryModal units={units} departments={departments} />;
}
