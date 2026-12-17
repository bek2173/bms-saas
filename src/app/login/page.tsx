import Link from "next/link";
import { ArrowRightIcon, BuildingIcon, CheckIcon } from "@/components/icons";
import LoginForm from "@/features/auth/login-form";

export const metadata = {
  title: "Sign in | Building OS",
};

const perks = [
  "Role based access for every team",
  "Tenants report, departments resolve",
  "Live inspection reports and dashboards",
];

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-stone-soft bg-white shadow-2xl shadow-ink/10 lg:grid-cols-2">
        <div className="hidden flex-col justify-between bg-ink p-10 lg:flex">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-deep to-emerald-light text-white shadow-lg shadow-emerald-deep/40">
              <BuildingIcon width={20} height={20} />
            </span>
            <div>
              <p className="text-base font-semibold tracking-tight text-cream">
                Building OS
              </p>
              <p className="text-xs text-taupe">Property management</p>
            </div>
          </Link>

          <div>
            <h1 className="text-3xl font-semibold leading-tight tracking-tight text-cream">
              One workspace for your whole building team.
            </h1>
            <ul className="mt-6 space-y-3">
              {perks.map((p) => (
                <li key={p} className="flex items-center gap-2.5 text-sm text-taupe">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-deep/40 text-white">
                    <CheckIcon width={12} height={12} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-taupe/70">
            © {new Date().getFullYear()} Building OS. All rights reserved.
          </p>
        </div>

        <div className="relative p-8 sm:p-10">
          <Link
            href="/"
            className="absolute right-6 top-6 inline-flex items-center gap-1.5 rounded-lg border border-stone-soft bg-white px-3 py-1.5 text-xs font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink sm:right-8 sm:top-8"
          >
            <ArrowRightIcon width={13} height={13} className="rotate-180" />
            Back to website
          </Link>

          <div className="mb-6 lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-deep to-emerald-light text-white">
                <BuildingIcon width={18} height={18} />
              </span>
              <span className="text-sm font-semibold text-ink">Building OS</span>
            </Link>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight text-ink">
            Welcome back
          </h2>
          <p className="mt-1 text-sm text-taupe">
            Sign in to your workspace to manage inquiries, departments and
            operations.
          </p>

          <LoginForm />
        </div>
      </div>
    </div>
  );
}
