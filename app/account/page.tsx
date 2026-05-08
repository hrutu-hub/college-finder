"use client";

import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card } from "../../components/Card";
import { formatFees, formatRating } from "../../lib/college-ui";
import type { College } from "../../services/colleges";

type CurrentUser = {
  id: string;
  name: string;
  email: string;
};

type SavedCollegeItem = {
  id: string;
  college_id: string | number;
  created_at?: string;
  college: College | null;
};

type SavedComparisonItem = {
  id: string;
  pair_key: string;
  left_college_id: string | number;
  right_college_id: string | number;
  created_at?: string;
  left_college: College | null;
  right_college: College | null;
};

function StatCard({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{helper}</p>
    </div>
  );
}

export default function AccountPage() {
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [savedColleges, setSavedColleges] = useState<SavedCollegeItem[]>([]);
  const [savedComparisons, setSavedComparisons] = useState<SavedComparisonItem[]>([]);

  const isLogin = mode === "login";
  const savedSummary = {
    colleges: savedColleges.length,
    comparisons: savedComparisons.length,
  };

  const collegeCount = useMemo(() => savedColleges.length, [savedColleges]);
  const comparisonCount = useMemo(() => savedComparisons.length, [savedComparisons]);

  useEffect(() => {
    const nextMode = new URLSearchParams(window.location.search).get("mode");
    if (nextMode === "login" || nextMode === "register") {
      setMode(nextMode);
    }
  }, []);

  async function loadAccount() {
    const meResponse = await fetch("/api/auth/me", { credentials: "include" });
    const meText = await meResponse.text();
    const meData = safeParseJson<{ user: CurrentUser | null }>(meText) ?? { user: null };
    setUser(meData.user);

    if (meData.user) {
      const [collegesResponse, comparisonsResponse] = await Promise.all([
        fetch("/api/saved-colleges", { credentials: "include" }),
        fetch("/api/saved-comparisons", { credentials: "include" }),
      ]);

      if (collegesResponse.ok) {
        const collegesText = await collegesResponse.text();
        const collegesData = safeParseJson<{ items: SavedCollegeItem[] }>(collegesText) ?? {
          items: [],
        };
        setSavedColleges(collegesData.items ?? []);
      }

      if (comparisonsResponse.ok) {
        const comparisonsText = await comparisonsResponse.text();
        const comparisonsData = safeParseJson<{ items: SavedComparisonItem[] }>(
          comparisonsText
        ) ?? { items: [] };
        setSavedComparisons(comparisonsData.items ?? []);
      }
    } else {
      setSavedColleges([]);
      setSavedComparisons([]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadAccount();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    const response = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(mode === "login" ? { email, password } : { name, email, password }),
    });

    const responseText = await response.text();
    const data = safeParseJson<{ user?: CurrentUser; error?: string }>(responseText) ?? {};

    if (!response.ok) {
      setError(data.error ?? "Unable to continue.");
      setSubmitting(false);
      return;
    }

    setUser(data.user ?? null);
    setSubmitting(false);
    await loadAccount();
  }

  function safeParseJson<T>(value: string): T | null {
    if (!value) return null;

    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }

  async function handleDeleteCollege(collegeId: string | number) {
    await fetch(`/api/saved-colleges?collegeId=${encodeURIComponent(String(collegeId))}`, {
      method: "DELETE",
      credentials: "include",
    });
    await loadAccount();
  }

  async function handleDeleteComparison(pairKey: string) {
    await fetch(`/api/saved-comparisons?pairKey=${encodeURIComponent(pairKey)}`, {
      method: "DELETE",
      credentials: "include",
    });
    await loadAccount();
  }

  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="h-96 animate-pulse rounded-[2rem] bg-white/80" />
        <div className="h-96 animate-pulse rounded-[2rem] bg-white/80" />
      </div>
    );
  }

  return (
    <section className="space-y-8 animate-fade-in">
      {!user ? (
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="max-w-3xl space-y-6 animate-rise">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                Account
              </p>
              <div className="space-y-4">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                  Save colleges and comparisons in one place.
                </h1>
                <p className="max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                  Sign in to keep your shortlist, saved comparisons, and planning notes.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                  Saved college lists
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                  Comparison history
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                  Academic planning
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Card title="Student ready" className="animate-rise">
                  <p className="text-sm text-slate-600">Quick access to your shortlist and comparisons.</p>
                </Card>
                <Card title="Secure profiles" className="animate-rise" style={{ animationDelay: "60ms" }}>
                  <p className="text-sm text-slate-600">Credentials stay in your database.</p>
                </Card>
                <Card title="Focused decisions" className="animate-rise" style={{ animationDelay: "120ms" }}>
                  <p className="text-sm text-slate-600">Keep admissions choices organized.</p>
                </Card>
              </div>
            </div>

            <Card title={isLogin ? "Sign in to continue" : "Create your account"} className="animate-rise">
              <div className="space-y-5">
                <div className="flex rounded-full bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setMode("login")}
                    className={`flex-1 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
                      isLogin ? "bg-white text-blue-700 shadow-sm" : "text-slate-500"
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("register")}
                    className={`flex-1 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
                      !isLogin ? "bg-white text-blue-700 shadow-sm" : "text-slate-500"
                    }`}
                  >
                    Register
                  </button>
                </div>

                <form className="space-y-4" onSubmit={handleSubmit}>
                  {!isLogin ? (
                    <label className="block space-y-2">
                      <span className="text-sm font-medium text-slate-700">Full name</span>
                      <input
                        suppressHydrationWarning
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Enter your name"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition-all duration-300 focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
                      />
                    </label>
                  ) : null}
                  <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-700">Email address</span>
                    <input
                      suppressHydrationWarning
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      type="email"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition-all duration-300 focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
                    />
                  </label>
                  <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-700">Password</span>
                    <input
                      suppressHydrationWarning
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your password"
                      type="password"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition-all duration-300 focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
                    />
                  </label>

                  {error ? <p className="text-sm text-rose-600">{error}</p> : null}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-70"
                  >
                    {submitting ? "Working..." : isLogin ? "Sign in" : "Create account"}
                  </button>
                </form>
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <>
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
            <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="max-w-3xl space-y-6 animate-rise">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                  Account
                </p>
                <div className="space-y-4">
                  <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                    Welcome, {user.name}.
                  </h1>
                  <p className="max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                    Your academic shortlist, comparison history, and saved college plans live here.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                    {savedSummary.colleges} saved colleges
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                    {savedSummary.comparisons} saved comparisons
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                    Student dashboard
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <Card title="Profile overview" className="animate-rise">
                  <div className="space-y-3 text-sm text-slate-600">
                    <div className="flex items-center justify-between gap-4">
                      <span>Name</span>
                      <span className="font-medium text-slate-900">{user.name}</span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span>Email</span>
                      <span className="font-medium text-slate-900">{user.email}</span>
                    </div>
                  </div>
                </Card>
                <Link
                  href="/"
                  className="block w-full rounded-xl bg-slate-100 px-5 py-3 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-200"
                >
                  Back to dashboard
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch("/api/auth/logout", {
                      method: "POST",
                      credentials: "include",
                    });
                    window.location.href = "/account";
                  }}
                  className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard label="Saved colleges" value={String(collegeCount)} helper="Your academic shortlist" />
            <StatCard
              label="Saved comparisons"
              value={String(comparisonCount)}
              helper="Side-by-side decision history"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Saved colleges" className="animate-slide-up">
              <div className="space-y-4">
                {savedColleges.length === 0 ? (
                  <p className="text-sm text-slate-500">No saved colleges yet.</p>
                ) : (
                  savedColleges.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50/30 p-4"
                    >
                      <div>
                        <p className="font-medium text-slate-900">{item.college?.name ?? "College"}</p>
                        <p className="text-sm text-slate-500">
                          {item.college?.location ?? "Location not listed"} •{" "}
                          {formatFees(item.college?.fees)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCollege(item.college_id)}
                        className="rounded-full bg-white px-4 py-2 text-sm font-medium text-blue-700 ring-1 ring-blue-100 transition hover:-translate-y-0.5 hover:ring-blue-200"
                      >
                        Remove
                      </button>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card title="Saved comparisons" className="animate-slide-up" style={{ animationDelay: "80ms" }}>
              <div className="space-y-4">
                {savedComparisons.length === 0 ? (
                  <p className="text-sm text-slate-500">No saved comparisons yet.</p>
                ) : (
                  savedComparisons.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-indigo-100 bg-indigo-50/30 p-4"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-medium text-slate-900">
                            {item.left_college?.name ?? "College 1"} vs{" "}
                            {item.right_college?.name ?? "College 2"}
                          </p>
                          <p className="text-sm text-slate-500">
                            {formatRating(item.left_college?.rating)} ★ vs{" "}
                            {formatRating(item.right_college?.rating)} ★
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteComparison(item.pair_key)}
                          className="rounded-full bg-white px-4 py-2 text-sm font-medium text-blue-700 ring-1 ring-indigo-100 transition hover:-translate-y-0.5 hover:ring-indigo-200"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </>
      )}

    </section>
  );
}
