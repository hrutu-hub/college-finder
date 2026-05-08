import Link from "next/link";
import { NavbarAuth } from "./NavbarAuth";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-blue-100/80 bg-white/80 backdrop-blur-2xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-[1.1rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-sky-500 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-transform duration-300 group-hover:scale-105">
            CF
          </div>
          <div className="leading-tight">
            <p className="text-[0.72rem] font-medium uppercase tracking-[0.22em] text-blue-600">
              Education hub
            </p>
            <span className="text-[1.08rem] font-semibold tracking-tight text-slate-900 sm:text-[1.15rem]">
              College Finder
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-3 text-sm">
          <Link
            href="/rank-finder"
            className="rounded-full border border-blue-100 bg-white px-4 py-2 text-blue-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:text-blue-900"
          >
            Rank Finder
          </Link>
          <Link
            href="/qa"
            className="rounded-full border border-blue-100 bg-white px-4 py-2 text-blue-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:text-blue-900"
          >
            Q/A
          </Link>
          <Link
            href="/compare"
            className="rounded-full border border-blue-100 bg-gradient-to-r from-blue-50 via-indigo-50 to-sky-50 px-4 py-2 text-blue-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:text-blue-900"
          >
            Compare
          </Link>
          <Link
            href="/account?mode=register"
            className="rounded-full border border-blue-100 bg-white px-4 py-2 text-blue-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:text-blue-900"
          >
            Account
          </Link>
          <NavbarAuth />
        </nav>
      </div>
    </header>
  );
}
