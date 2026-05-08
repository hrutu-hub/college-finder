"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Card } from "../../components/Card";
import { formatFees, formatRating } from "../../lib/college-ui";
import { examOptions, findRankMatches, type ExamType } from "../../lib/rank-finder";
import type { College } from "../../services/colleges";
import { fetchColleges } from "../../services/colleges";

function StatCard({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{helper}</p>
    </div>
  );
}

export default function RankFinderPage() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [exam, setExam] = useState<ExamType>("JEE Main");
  const [rank, setRank] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setIsLoading(true);
      setError("");

      const response = await fetchColleges();

      if (!active) return;

      if (!response.success) {
        setColleges([]);
        setError(response.error?.message ?? "Unable to load colleges.");
        setIsLoading(false);
        return;
      }

      setColleges(response.data);
      setIsLoading(false);
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  const result = useMemo(() => findRankMatches(colleges, exam, rank), [colleges, exam, rank]);

  const summary = useMemo(() => {
    if (!result.valid || result.rank === null) {
      return null;
    }

    const safe = result.matches.filter((college) => college.fit === "Safe").length;
    const target = result.matches.filter((college) => college.fit === "Target").length;
    const reach = result.matches.filter((college) => college.fit === "Reach").length;

    return { safe, target, reach };
  }, [result]);

  return (
    <section className="space-y-10 animate-fade-in">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
              Rank Finder
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Find colleges by exam rank
            </h1>
            <p className="text-sm leading-6 text-slate-600">
              Enter your exam and rank to get a rule‑based shortlist (safe/target/reach).
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/"
                className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Back to dashboard
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            <StatCard label="Colleges loaded" value={String(colleges.length)} helper="From Supabase" />
            <StatCard label="Safe matches" value={summary ? String(summary.safe) : "0"} helper="Within range" />
            <StatCard label="Target matches" value={summary ? String(summary.target) : "0"} helper="Good fit" />
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.6fr]">
        <Card title="Enter details" className="animate-rise">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="block text-sm font-medium text-blue-700">Exam</span>
              <select
                suppressHydrationWarning
                value={exam}
                onChange={(event) => setExam(event.target.value as ExamType)}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-all duration-300 focus:border-slate-300 focus:ring-4 focus:ring-slate-200"
              >
                {examOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <span className="block text-sm font-medium text-blue-700">Rank</span>
              <input
                suppressHydrationWarning
                type="number"
                min="1"
                value={rank}
                onChange={(event) => setRank(event.target.value)}
                placeholder="e.g. 12000"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-all duration-300 focus:border-slate-300 focus:ring-4 focus:ring-slate-200"
              />
            </label>
          </div>
          <p className="mt-4 text-sm text-slate-500">
            This uses a heuristic score based on rating, placement, and fees. It&apos;s not an
            official cutoff list.
          </p>
        </Card>

        <Card title="Result summary" className="animate-rise" style={{ animationDelay: "90ms" }}>
          {!result.valid ? (
            <p className="text-sm text-slate-500">Enter a valid rank to see college matches.</p>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Rank</span>
                <span className="font-medium text-slate-900">{result.rank?.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Matches</span>
                <span className="font-medium text-slate-900">{result.matches.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Exam</span>
                <span className="font-medium text-slate-900">{exam}</span>
              </div>
            </div>
          )}
        </Card>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 animate-scale-in">
          {error}
        </div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {isLoading
          ? Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-40 animate-pulse rounded-[1.75rem] bg-white/80" />
            ))
          : result.matches.length === 0
            ? (
              <div className="md:col-span-2 xl:col-span-3 rounded-[2rem] border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm">
                <p className="text-lg font-medium text-slate-900">No matches yet</p>
                <p className="mt-2 text-sm text-slate-500">
                  Try a different rank or exam to widen the range.
                </p>
              </div>
              )
            : result.matches.map((college, index) => (
                <Card
                  key={String(college.id ?? college.name ?? index)}
                  title={college.name ?? "Untitled college"}
                  badge={
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-semibold ring-1 ${
                        college.fit === "Safe"
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
                          : college.fit === "Target"
                            ? "bg-blue-50 text-blue-700 ring-blue-100"
                            : "bg-amber-50 text-amber-700 ring-amber-100"
                      }`}
                    >
                      {college.fit}
                    </span>
                  }
                  style={{ animationDelay: `${index * 70}ms` }}
                  className="animate-rise"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-slate-500">Location</span>
                      <span className="font-medium text-slate-800">
                        {college.location ?? "Not listed"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-slate-500">Fees</span>
                      <span className="font-medium text-slate-800">{formatFees(college.fees)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-slate-500">Rating</span>
                      <span className="font-medium text-slate-800">
                        {formatRating(college.rating)} / 5
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-slate-500">Predicted cutoff</span>
                      <span className="font-medium text-slate-800">
                        {college.predictedCutoff.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500">{college.rationale}</p>
                  </div>
                </Card>
              ))}
      </div>
    </section>
  );
}

