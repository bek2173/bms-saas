"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PasswordInput from "@/components/password-input";
import { inputCls } from "@/components/ui";
import { ShieldIcon } from "@/components/icons";

export default function LoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      if (res.ok) {
        router.push("/app");
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Sign in failed. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <label className="block text-sm font-medium text-taupe">
        Work email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="admin@buildingos.app"
          className={`${inputCls} mt-1.5`}
        />
      </label>
      <label className="block text-sm font-medium text-taupe">
        Password
        <PasswordInput
          name="password"
          required
          autoComplete="current-password"
          placeholder="Your password"
          className="mt-1.5"
        />
      </label>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-xl bg-gradient-to-b from-gold to-gold-strong px-4 py-3 text-sm font-semibold text-[#ffffff] shadow-lg shadow-gold-strong/30 transition-all hover:brightness-110 disabled:opacity-50"
      >
        {busy ? "Signing in..." : "Sign in"}
      </button>

      <div className="rounded-xl border border-stone-soft bg-sand/50 p-4">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-taupe">
          <ShieldIcon width={13} height={13} />
          Demo accounts
        </p>
        <ul className="mt-2 space-y-1 text-xs text-taupe/80">
          <li>
            <span className="font-medium text-ink">admin@buildingos.app</span>{" "}
            / admin123 (super admin - routes work, final approval)
          </li>
          <li>
            <span className="font-medium text-ink">
              plumbing@buildingos.app
            </span>{" "}
            / plumbing123 (department manager - assigns workers, approves)
          </li>
          <li>
            <span className="font-medium text-ink">
              plumbing-worker@buildingos.app
            </span>{" "}
            / plumbingworker123 (worker - does the assigned jobs)
          </li>
          <li>
            Every department has a manager (<span className="font-medium">electrical, hvac, security, cleaning,
            landscaping, general, it</span>… password + 123) and a worker
            (<span className="font-medium">&lt;team&gt;-worker@buildingos.app</span> / &lt;team&gt;worker123)
          </li>
        </ul>
      </div>
    </form>
  );
}
