import { NextResponse } from "next/server";
import { deleteInquiry, getInquiries } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { removeStoredUpload } from "@/lib/uploads";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Sign in to delete inquiries" }, { status: 401 });
  }
  const { id } = await params;
  const target = getInquiries().find((i) => i.id === id);
  if (!target) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }
  if (user.role !== "super_admin" && target.department !== user.department) {
    return NextResponse.json(
      { error: "You can only delete inquiries assigned to your department" },
      { status: 403 }
    );
  }
  const removed = deleteInquiry(id);
  if (!removed) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }
  for (const p of target.photos ?? []) removeStoredUpload(p);
  return NextResponse.json(removed);
}
