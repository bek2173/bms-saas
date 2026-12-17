import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { addUser, getDepartmentNames, getUsers } from "@/lib/db";
import {
  adminOnly,
  getSession,
  hashPassword,
  SESSION_SECRET,
  type User,
} from "@/lib/auth";
import { encryptSecret } from "@/lib/crypto";
import { saveImage } from "@/lib/uploads";
import type { PublicUser } from "@/lib/types";

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    photo: user.photo ?? null,
  };
}

export async function GET(request: Request) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to view users" },
      { status: 401 }
    );
  }
  const { searchParams } = new URL(request.url);
  const department = searchParams.get("department");
  let users = getUsers();
  // Department staff only see their own team's members (needed to assign work).
  if (user.role !== "super_admin") {
    users = users.filter((u) => u.department === user.department);
  } else if (department) {
    users = users.filter((u) => u.department === department);
  }
  return NextResponse.json(users.map(toPublicUser));
}

export async function POST(request: Request) {
  if (!(await adminOnly())) {
    return NextResponse.json(
      { error: "Only the super admin can add users" },
      { status: 403 }
    );
  }
  const body = await request.json();
  const {
    name,
    email,
    password,
    role = "department_worker",
    department = null,
    photo,
  } = body;

  if (typeof name !== "string" || name.trim().length === 0) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }
  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "A valid email is required" }, { status: 400 });
  }
  if (typeof password !== "string" || password.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters" },
      { status: 400 }
    );
  }
  const cleanRole =
    role === "super_admin" || role === "department_manager"
      ? role
      : "department_worker";
  const cleanDept =
    cleanRole === "super_admin"
      ? null
      : typeof department === "string" && getDepartmentNames().includes(department)
        ? department
        : null;

  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return NextResponse.json(
      { error: "A user with that email already exists" },
      { status: 409 }
    );
  }

  const { salt, passwordHash } = await hashPassword(password);
  const photoPath =
    typeof photo === "string" && photo.startsWith("data:image/")
      ? saveImage(photo, `member-${randomUUID().slice(0, 8)}`)
      : null;
  const user: User = {
    id: `u_${randomUUID().slice(0, 8)}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    salt,
    passwordHash,
    passwordEnc: encryptSecret(password, SESSION_SECRET),
    photo: photoPath,
    role: cleanRole,
    department: cleanDept,
  };

  return NextResponse.json(toPublicUser(addUser(user)), { status: 201 });
}
