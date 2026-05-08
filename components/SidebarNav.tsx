"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = {
  href: string;
  label: string;
  badge?: string;
  icon: (props: { className?: string }) => React.ReactNode;
};

const navItems: NavItem[] = [
  {
    href: "/",
    label: "Dashboard",
    icon: ({ className }) => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M3 13h8V3H3v10Z" />
        <path d="M13 21h8v-8h-8v8Z" />
        <path d="M13 3h8v6h-8V3Z" />
        <path d="M3 17h8v4H3v-4Z" />
      </svg>
    ),
  },
  {
    href: "/compare",
    label: "Compare",
    icon: ({ className }) => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5" />
        <path d="M14 21h5a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-5" />
        <path d="M8 12h8" />
        <path d="M12 8v8" />
      </svg>
    ),
  },
  {
    href: "/rank-finder",
    label: "Rank Finder",
    icon: ({ className }) => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M4 19V5" />
        <path d="M4 19h16" />
        <path d="M8 17V11" />
        <path d="M12 17V7" />
        <path d="M16 17v-5" />
      </svg>
    ),
  },
  {
    href: "/qa",
    label: "Q/A",
    icon: ({ className }) => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z" />
        <path d="M9 9h6" />
        <path d="M9 13h3" />
      </svg>
    ),
  },
  {
    href: "/account",
    label: "Account",
    icon: ({ className }) => (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M20 21a8 8 0 1 0-16 0" />
        <path d="M12 13a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z" />
      </svg>
    ),
  },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNav() {
  const pathname = usePathname() ?? "/";

  return (
    <nav className="space-y-1">
      {navItems.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={[
              "group flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
              active
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            ].join(" ")}
          >
            <span className="flex min-w-0 items-center gap-3">
              <span
                className={[
                  "flex h-9 w-9 items-center justify-center rounded-xl transition",
                  active ? "bg-white/15 text-white" : "bg-slate-100 text-slate-600 group-hover:bg-slate-200",
                ].join(" ")}
                aria-hidden="true"
              >
                {Icon({ className: "h-4 w-4" })}
              </span>
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge ? (
              <span
                className={[
                  "rounded-full px-2 py-0.5 text-[0.7rem] font-semibold",
                  active ? "bg-white/15 text-white" : "bg-slate-200 text-slate-700",
                ].join(" ")}
              >
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

