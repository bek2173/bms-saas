"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DollarIcon,
  FileTextIcon,
  GridIcon,
  HomeIcon,
  InboxIcon,
  LayersIcon,
  UsersIcon,
  WrenchIcon,
  CheckIcon,
} from "@/components/icons";
import type { Session } from "@/lib/auth";

const allLinks = [
  { href: "/app", label: "Dashboard", icon: GridIcon },
  { href: "/app/inquiries", label: "Inquiries", icon: InboxIcon },
  { href: "/app/departments", label: "Departments", icon: LayersIcon },
  { href: "/app/units", label: "Units", icon: HomeIcon },
  { href: "/app/residents", label: "Residents", icon: UsersIcon },
  { href: "/app/maintenance", label: "Maintenance", icon: WrenchIcon },
  { href: "/app/inspections", label: "Inspections", icon: FileTextIcon },
  { href: "/app/inspections/rooms", label: "Room checks", icon: CheckIcon },
  { href: "/app/finance", label: "Finance", icon: DollarIcon },
];

const departmentLinks = [
  { href: "/app", label: "Dashboard", icon: GridIcon },
  { href: "/app/inquiries", label: "My queue", icon: InboxIcon },
  { href: "/app/maintenance", label: "Maintenance", icon: WrenchIcon },
  { href: "/app/inspections", label: "Inspections", icon: FileTextIcon },
  { href: "/app/inspections/rooms", label: "Room checks", icon: CheckIcon },
  { href: "/app/departments", label: "My department", icon: LayersIcon },
];

export default function NavLinks({ user }: { user: Session }) {
  const pathname = usePathname();
  const links = user.role === "super_admin" ? allLinks : departmentLinks;

  return (
    <div className="flex flex-col gap-1">
      <p className="px-2 pb-2 pt-3 text-[11px] font-semibold uppercase tracking-wider text-taupe">
        {user.role === "super_admin" ? "Workspace" : user.department ?? "My team"}
      </p>
      {links.map((link) => {
        // Exact match for the dashboard so sub-pages never keep it highlighted
        const active =
          link.href === "/app"
            ? pathname === "/app" || pathname === "/app/"
            : pathname === link.href || pathname.startsWith(link.href + "/");
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-gradient-to-r from-gold-strong to-gold text-white shadow-md shadow-ink/40"
                : "text-taupe hover:bg-white/5 hover:text-gold-light"
            }`}
          >
            <Icon width={17} height={17} />
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}
