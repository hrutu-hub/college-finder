"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type CurrentUser = {
  id: string;
  name: string;
  email: string;
};

export function NavbarAuth() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      const response = await fetch("/api/auth/me", { credentials: "include" });
      const text = await response.text();
      const data = text ? (JSON.parse(text) as { user: CurrentUser | null }) : { user: null };

      if (!active) return;

      setUser(data.user);
      setLoading(false);
    }

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    setUser(null);
    window.location.href = "/account";
  }

  if (loading) {
    return <div className="h-10 w-32 animate-pulse rounded-full bg-slate-100" />;
  }

  if (!user) return null;

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/account?mode=register"
        className="rounded-full border border-blue-100 bg-white px-4 py-2 text-blue-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:text-blue-900"
      >
        {user.name}
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        className="rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 px-4 py-2 text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/20"
      >
        Logout
      </button>
    </div>
  );
}
