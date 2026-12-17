import Link from "next/link";
import { redirect } from "next/navigation";
import NavLinks from "@/components/nav-links";
import LogoutButton from "@/features/auth/logout-button";
import { BuildingIcon } from "@/components/icons";
import { getSession } from "@/lib/auth";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getSession();
  if (!user) redirect("/login");

  const roleLabel =
    user.role === "super_admin"
      ? "Super admin"
      : user.role === "department_manager"
        ? `${user.department ?? "Dept"} manager`
        : user.department
          ? `${user.department} worker`
          : "Team member";
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex h-screen bg-cream text-ink">
      <aside className="flex w-60 shrink-0 flex-col border-r border-ink/60 bg-ink">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-deep to-emerald-light text-white shadow-lg shadow-emerald-deep/40">
            <BuildingIcon width={18} height={18} />
          </span>
          <div>
            <p className="text-sm font-semibold tracking-tight text-cream">
              Building OS
            </p>
            <p className="text-[11px] text-taupe">Property management</p>
          </div>
        </div>

        <nav className="mt-2 flex-1 overflow-y-auto px-3 pb-4">
          <NavLinks user={user} />
        </nav>

        <div className="space-y-2 border-t border-white/10 p-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-taupe transition-colors hover:bg-white/5 hover:text-gold-light"
          >
            ← Back to website
          </Link>
          <div className="flex items-center gap-2.5 rounded-xl bg-white/5 p-2.5">
            {user.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.photo}
                alt=""
                className="h-8 w-8 shrink-0 rounded-lg border border-white/10 object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-gold to-gold-strong text-xs font-bold text-[#ffffff]">
                {initials}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-cream">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-taupe">{roleLabel}</p>
            </div>
            <LogoutButton />
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
