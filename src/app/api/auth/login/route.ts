import { NextResponse } from "next/server";
import { getUsers } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { checkRateLimit, clientIp, pruneRateLimits } from "@/lib/rate-limit";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_ATTEMPTS_PER_EMAIL = 10;
const LOGIN_ATTEMPTS_PER_IP = 40;

export async function POST(request: Request) {
  const body = await request.json();
  const { email, password } = body;

  if (typeof email !== "string" || typeof password !== "string") {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 }
    );
  }

  pruneRateLimits();
  const ip = clientIp(request);
  const perEmail = checkRateLimit(`${ip}::${email.trim().toLowerCase()}`, {
    limit: LOGIN_ATTEMPTS_PER_EMAIL,
    windowMs: LOGIN_WINDOW_MS,
  });
  const perIp = checkRateLimit(`ip:${ip}`, {
    limit: LOGIN_ATTEMPTS_PER_IP,
    windowMs: LOGIN_WINDOW_MS,
  });

  if (!perEmail.ok || !perIp.ok) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(
            Math.max(perEmail.retryAfterSeconds, perIp.retryAfterSeconds)
          ),
        },
      }
    );
  }

  const user = getUsers().find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  );

  if (!user || !(await verifyPassword(user, password))) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }

  await createSession(user.id);

  return NextResponse.json({
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
  });
}
