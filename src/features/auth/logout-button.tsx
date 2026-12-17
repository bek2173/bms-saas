"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogoutIcon } from "@/components/icons";

export default function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      onClick={logout}
      disabled={busy}
      title="Sign out"
      aria-label="Sign out"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-taupe transition-colors hover:bg-white/10 hover:text-gold-light disabled:opacity-50"
    >
      <LogoutIcon width={15} height={15} />
    </button>
  );
}
