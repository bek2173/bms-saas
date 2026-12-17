import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { deleteUser, getDepartmentNames, getUsers, updateUser } from "@/lib/db";
import {
  adminOnly,
  getSession,
  hashPassword,
  SESSION_SECRET,
  type User,
} from "@/lib/auth";
import { decryptSecret, encryptSecret } from "@/lib/crypto";
import { removeStoredUpload, saveImage } from "@/lib/uploads";
import { toPublicUser } from "../route";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can edit users" },
      { status: 403 }
    );
  }
  const { id } = await params;
  const body = await request.json();
  const session = await getSession();

  const patch: Partial<
    Pick<
      User,
      | "name"
      | "email"
      | "role"
      | "department"
      | "salt"
      | "passwordHash"
      | "passwordEnc"
      | "photo"
    >
  > = {};
  if (typeof body.name === "string" && body.name.trim()) {
    patch.name = body.name.trim();
  }
  if (typeof body.email === "string" && /^\S+@\S+\.\S+$/.test(body.email)) {
    patch.email = body.email.trim().toLowerCase();
  }
  if (typeof body.password === "string" && body.password.length >= 6) {
    const { salt, passwordHash } = await hashPassword(body.password);
    patch.salt = salt;
    patch.passwordHash = passwordHash;
    patch.passwordEnc = encryptSecret(body.password, SESSION_SECRET);
  }
  if (typeof body.photo === "string" && body.photo.startsWith("data:image/")) {
    const saved = saveImage(body.photo, `member-${randomUUID().slice(0, 8)}`);
    if (saved) patch.photo = saved;
  } else if (body.photo === null) {
    patch.photo = null;
  }
  if (
    body.role === "super_admin" ||
    body.role === "department_manager" ||
    body.role === "department_worker"
  ) {
    patch.role = body.role;
  }
  if (typeof body.department === "string") {
    patch.department =
      body.department === "" ||
      getDepartmentNames().includes(body.department)
        ? body.department === ""
          ? null
          : body.department
        : patch.department;
  }

  const target = getUsers().find((u) => u.id === id);
  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Never allow removing the last super admin, or demoting yourself.
  const superAdmins = getUsers().filter((u) => u.role === "super_admin");
  if (
    target.role === "super_admin" &&
    patch.role !== "super_admin" &&
    superAdmins.length <= 1
  ) {
    return NextResponse.json(
      { error: "Cannot demote the last super admin" },
      { status: 400 }
    );
  }
  if (session?.id === id && patch.role !== "super_admin") {
    return NextResponse.json(
      { error: "You cannot demote your own account" },
      { status: 400 }
    );
  }

  const updated = updateUser(id, patch);
  if (!updated) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  if (patch.photo !== undefined && patch.photo !== target.photo) {
    removeStoredUpload(target.photo);
  }
  return NextResponse.json(toPublicUser(updated));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can view member details" },
      { status: 403 }
    );
  }
  const { id } = await params;
  const target = getUsers().find((u) => u.id === id);
  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json({
    ...toPublicUser(target),
    // Recoverable copy of the password (encrypted at rest), only for the admin.
    password: target.passwordEnc ? decryptSecret(target.passwordEnc, SESSION_SECRET) : null,
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can delete users" },
      { status: 403 }
    );
  }
  const { id } = await params;
  const session = await getSession();
  if (session?.id === id) {
    return NextResponse.json(
      { error: "You cannot delete your own account" },
      { status: 400 }
    );
  }

  const superAdmins = getUsers().filter((u) => u.role === "super_admin");
  const target = getUsers().find((u) => u.id === id);
  if (target?.role === "super_admin" && superAdmins.length <= 1) {
    return NextResponse.json(
      { error: "Cannot delete the last super admin" },
      { status: 400 }
    );
  }

  const removed = deleteUser(id);
  if (!removed) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json(toPublicUser(removed));
}
