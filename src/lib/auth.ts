import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getUsers } from "./db";
import {
  createPasswordHash,
  createSessionToken,
  verifyPasswordHash,
  verifySessionToken,
} from "./crypto";

export type Role = "super_admin" | "department_manager" | "department_worker";

export interface User {
  id: string;
  name: string;
  email: string;
  salt: string;
  passwordHash: string;
  /** Encrypted-at-rest copy so the admin can view a member's password. */
  passwordEnc: string | null;
  photo: string | null;
  role: Role;
  department: string | null;
}

export interface Session {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string | null;
  photo: string | null;
}

const SESSION_COOKIE = "bms_session";
const SESSION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Secret used to sign session cookies. Set SESSION_SECRET in .env.local /
 * your hosting provider. The fallback only exists so a fresh local checkout
 * works out of the box; production must override it.
 */
export const SESSION_SECRET =
  process.env.SESSION_SECRET || "bms-local-dev-secret-change-me";

/** New salt + scrypt hash for a password (seeds, admin-set passwords). */
export function hashPassword(password: string): Promise<{
  salt: string;
  passwordHash: string;
}> {
  return createPasswordHash(password);
}

export function verifyPassword(user: User, password: string): Promise<boolean> {
  return verifyPasswordHash(password, user.salt, user.passwordHash);
}

function toSession(user: User): Session {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    photo: user.photo ?? null,
  };
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const parsed = verifySessionToken(raw, SESSION_SECRET);
  if (!parsed) return null;
  const user = getUsers().find((u) => u.id === parsed.uid);
  if (!user) return null;
  return toSession(user);
}

export async function createSession(userId: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(userId, SESSION_MS, SESSION_SECRET), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: SESSION_MS / 1000,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export function isAdmin(user: Session | null): user is Session & { role: "super_admin" } {
  return user?.role === "super_admin";
}

export async function requireUser(): Promise<Session> {
  const user = await getSession();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<Session> {
  const user = await requireUser();
  if (user.role !== "super_admin") redirect("/app");
  return user;
}

/** Route-handler friendly check: true when the caller is the super admin. */
export async function adminOnly(): Promise<boolean> {
  const user = await getSession();
  return user?.role === "super_admin";
}

/** True when the user manages a department (can assign workers and approve). */
export function isManager(user: Session | null): boolean {
  return user?.role === "department_manager";
}

/** True when the user is a department worker (does the hands-on work). */
export function isWorker(user: Session | null): boolean {
  return user?.role === "department_worker";
}

/** True when the user belongs to the given department (any staff role). */
export function inDepartment(user: Session | null, department: string): boolean {
  return user?.department === department;
}
