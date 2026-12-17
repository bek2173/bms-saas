import Link from "next/link";
import { BuildingIcon, HomeIcon, ArrowRightIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ink px-6 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-deep to-emerald-light text-gold-light shadow-2xl shadow-emerald-deep/40">
        <BuildingIcon width={30} height={30} />
      </span>
      <p className="mt-8 text-sm font-semibold uppercase tracking-[0.3em] text-gold-light">
        Error 404
      </p>
      <h1 className="mt-3 max-w-xl text-4xl font-semibold tracking-tight text-cream sm:text-5xl">
        This floor does not exist.
      </h1>
      <p className="mt-4 max-w-md text-sm text-taupe">
        The page you are looking for may have moved, or the link is broken.
        Head back to the lobby and find your way from there.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-gold to-gold-strong px-6 py-3 text-sm font-semibold text-[#ffffff] shadow-lg shadow-gold-strong/30 transition-all hover:brightness-110"
        >
          <HomeIcon width={16} height={16} />
          Back to the website
        </Link>
        <Link
          href="/app"
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3 text-sm font-medium text-cream transition-colors hover:border-gold/50 hover:text-gold-light"
        >
          Open the app
          <ArrowRightIcon width={15} height={15} />
        </Link>
      </div>
    </div>
  );
}
