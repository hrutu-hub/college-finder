"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { NavbarAuth } from "./NavbarAuth";
import { SidebarNav } from "./SidebarNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileNavOpen(false);
    }

    if (!mobileNavOpen) return;
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileNavOpen]);

  return (
    <div className="min-h-screen">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-6 space-y-5">
              <Link href="/" className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-sky-500 text-sm font-semibold text-white shadow-sm">
                  CD
                </div>
                <div className="leading-tight">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-slate-500">
                    College Discovery
                  </p>
                  <p className="text-base font-semibold tracking-tight text-slate-900">
                    Dashboard
                  </p>
                </div>
              </Link>

              <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
                <SidebarNav />
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-blue-700 via-blue-700 to-indigo-700 p-4 text-white shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/70">
                  Tip
                </p>
                <p className="mt-2 text-sm leading-6 text-white/90">
                  Use <span className="font-semibold">Compare</span> to shortlist faster, then
                  save your picks in <span className="font-semibold">Account</span>.
                </p>
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <header className="sticky top-0 z-30 -mx-4 mb-6 border-b border-slate-200/80 bg-white/80 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-2xl lg:border lg:bg-white lg:px-5 lg:shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition hover:bg-slate-200 lg:hidden"
                    onClick={() => setMobileNavOpen(true)}
                    aria-label="Open navigation"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      <path d="M4 6h16" />
                      <path d="M4 12h16" />
                      <path d="M4 18h16" />
                    </svg>
                  </button>
                  <div className="h-10 w-1.5 rounded-full bg-gradient-to-b from-blue-600 via-indigo-600 to-sky-500" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      College Discovery
                    </p>
                    <p className="text-xs text-slate-500">
                      Explore, compare, and save your shortlist
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href="/compare"
                    className="hidden rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 sm:inline-flex"
                  >
                    Compare
                  </Link>
                  <NavbarAuth />
                </div>
              </div>
            </header>

            <main>{children}</main>
          </div>
        </div>
      </div>

      {mobileNavOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[86%] max-w-sm bg-white shadow-2xl ring-1 ring-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
              <Link
                href="/"
                onClick={() => setMobileNavOpen(false)}
                className="flex items-center gap-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-sky-500 text-sm font-semibold text-white shadow-sm">
                  CD
                </div>
                <div className="leading-tight">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-slate-500">
                    College Discovery
                  </p>
                  <p className="text-base font-semibold tracking-tight text-slate-900">
                    Navigation
                  </p>
                </div>
              </Link>
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition hover:bg-slate-200"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18" />
                  <path d="M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-4">
              <div
                onClick={(event) => {
                  const target = event.target as HTMLElement;
                  if (target.closest("a")) setMobileNavOpen(false);
                }}
                className="rounded-2xl bg-white"
              >
                <SidebarNav />
              </div>

              <div className="mt-5 rounded-2xl bg-gradient-to-br from-blue-700 via-blue-700 to-indigo-700 p-4 text-white shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/70">
                  Quick action
                </p>
                <Link
                  href="/compare"
                  onClick={() => setMobileNavOpen(false)}
                  className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  Open Compare
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

