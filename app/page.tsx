"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Card } from "../components/Card";
import { buildCompareRows, formatFees, formatRating, type CompareRow } from "../lib/college-ui";
import type { College } from "../services/colleges";
import { fetchCollegeById, fetchColleges } from "../services/colleges";

type CompareSlot = "left" | "right";

function CollegeSkeleton() {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="animate-pulse space-y-4">
        <div className="h-5 w-3/5 rounded-full bg-slate-200" />
        <div className="h-4 w-2/5 rounded-full bg-slate-200" />
        <div className="h-4 w-1/2 rounded-full bg-slate-200" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-8 w-24 rounded-full bg-slate-200" />
          <div className="h-4 w-16 rounded-full bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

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
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
        {label}
      </p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
        {value}
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{helper}</p>
    </div>
  );
}

function FeatureCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-sky-500 text-sm font-semibold text-white shadow-sm">
        CD
      </div>
      <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-900">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}

export default function Home() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [maxFees, setMaxFees] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [compareIds, setCompareIds] = useState<Record<CompareSlot, string>>({
    left: "",
    right: "",
  });
  const [compareLeft, setCompareLeft] = useState<College | null>(null);
  const [compareRight, setCompareRight] = useState<College | null>(null);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareError, setCompareError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;

    async function loadColleges() {
      setIsLoading(true);
      setError("");

      const response = await fetchColleges({
        search: debouncedSearch,
        location: selectedLocation,
        maxFees: maxFees === "" ? undefined : maxFees,
      });

      if (!active) return;

      if (!response.success) {
        setColleges([]);
        setIsLoading(false);
        setError(response.error?.message ?? "Unable to load colleges.");
        return;
      }

      setColleges(response.data);
      setIsLoading(false);
    }

    loadColleges();
    return () => {
      active = false;
    };
  }, [debouncedSearch, selectedLocation, maxFees]);

  useEffect(() => {
    let active = true;

    async function loadLocations() {
      const response = await fetchColleges();
      if (!active || !response.success) return;

      const uniqueLocations = Array.from(
        new Set(
          response.data
            .map((college) => college.location)
            .filter(Boolean)
            .map((location) => String(location).trim())
        )
      ).sort((a, b) => a.localeCompare(b));

      setLocations(uniqueLocations);
    }

    loadLocations();
    return () => {
      active = false;
    };
  }, []);

  const selectableColleges = useMemo(
    () =>
      colleges.filter(
        (college): college is College & { id: string | number } =>
          college.id !== undefined && college.id !== null
      ),
    [colleges]
  );

  useEffect(() => {
    if (compareIds.left || compareIds.right || selectableColleges.length < 2) return;
    setCompareIds({
      left: String(selectableColleges[0].id),
      right: String(selectableColleges[1].id),
    });
  }, [compareIds.left, compareIds.right, selectableColleges]);

  useEffect(() => {
    if (!compareIds.left || !compareIds.right) {
      setCompareLeft(null);
      setCompareRight(null);
      setCompareError("");
      return;
    }

    let active = true;

    async function loadComparison() {
      setCompareLoading(true);
      setCompareError("");

      const [left, right] = await Promise.all([
        fetchCollegeById(compareIds.left),
        fetchCollegeById(compareIds.right),
      ]);

      if (!active) return;

      if (!left.success || !left.data || !right.success || !right.data) {
        setCompareLeft(null);
        setCompareRight(null);
        setCompareError(
          left.error?.message ?? right.error?.message ?? "Unable to compare colleges."
        );
        setCompareLoading(false);
        return;
      }

      setCompareLeft(left.data);
      setCompareRight(right.data);
      setCompareLoading(false);
    }

    loadComparison();
    return () => {
      active = false;
    };
  }, [compareIds.left, compareIds.right]);

  const maxFeesValue = useMemo(
    () => (maxFees === "" ? "" : Number(maxFees)),
    [maxFees]
  );

  const compareRows = useMemo<CompareRow[]>(() => {
    if (!compareLeft || !compareRight) return [];
    return buildCompareRows(compareLeft, compareRight);
  }, [compareLeft, compareRight]);

  const stats = useMemo(
    () => [
      {
        label: "Colleges available",
        value: String(selectableColleges.length),
        helper: "Freshly loaded from Supabase",
      },
      {
        label: "Locations",
        value: String(locations.length),
        helper: "Filter by city or campus hub",
      },
      {
        label: "Average rating",
        value:
          selectableColleges.length > 0
            ? (
                selectableColleges.reduce((sum, college) => {
                  const rating = Number(college.rating);
                  return sum + (Number.isNaN(rating) ? 0 : rating);
                }, 0) / selectableColleges.length
              ).toFixed(1)
            : "0.0",
        helper: "A quick quality snapshot",
      },
    ],
    [locations.length, selectableColleges]
  );

  return (
    <section className="animate-fade-in space-y-10">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-slate-600">
              College Discovery
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" aria-hidden="true" />
              Live data
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Discover colleges, compare options, and build a shortlist.
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              A professional dashboard for exploring colleges, applying filters, and
              making confident decisions with side‑by‑side comparisons.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/compare"
                className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Open compare
              </Link>
              <a
                href="#explore"
                className="rounded-xl bg-slate-100 px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
              >
                Explore colleges
              </a>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            <StatCard label={stats[0].label} value={stats[0].value} helper={stats[0].helper} />
            <StatCard label={stats[1].label} value={stats[1].value} helper={stats[1].helper} />
            <StatCard label={stats[2].label} value={stats[2].value} helper={stats[2].helper} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <FeatureCard
          title="Fast filtering"
          description="Search by name, filter by location, and narrow by budget without friction."
        />
        <FeatureCard
          title="Side-by-side compare"
          description="Evaluate fees, placement, rating, and location with a clean comparison view."
        />
        <FeatureCard
          title="Polished detail pages"
          description="Open any college profile for a premium layout with courses and placements."
        />
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8 animate-rise">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
            Filters
          </p>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Find the right fit faster
          </h2>
          <p className="text-sm leading-6 text-slate-600">
            Search by name, filter by location, and cap fees to narrow the list.
          </p>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-12">
          <label className="lg:col-span-6">
            <span className="mb-2 block text-sm font-medium text-slate-700">
              Search by name
            </span>
            <input
              suppressHydrationWarning
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search colleges..."
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-300 focus:ring-4 focus:ring-slate-200"
            />
          </label>

          <label className="lg:col-span-3">
            <span className="mb-2 block text-sm font-medium text-slate-700">
              Location
            </span>
            <select
              suppressHydrationWarning
              value={selectedLocation}
              onChange={(event) => setSelectedLocation(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-300 focus:ring-4 focus:ring-slate-200"
            >
              <option value="">All locations</option>
              {locations.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </select>
          </label>

          <label className="lg:col-span-3">
            <span className="mb-2 block text-sm font-medium text-slate-700">
              Max fees
            </span>
            <input
              suppressHydrationWarning
              type="number"
              min="0"
              value={maxFees}
              onChange={(event) => setMaxFees(event.target.value)}
              placeholder="Any"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-300 focus:ring-4 focus:ring-slate-200"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-500">
          <span>{colleges.length} colleges shown</span>
          {maxFeesValue !== "" ? (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
              Max fees: {formatFees(maxFeesValue)}
            </span>
          ) : null}
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 animate-scale-in">
          {error}
        </div>
      ) : null}

      <div id="explore" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {isLoading
          ? Array.from({ length: 6 }).map((_, index) => <CollegeSkeleton key={index} />)
          : colleges.length === 0
            ? (
              <div className="md:col-span-2 xl:col-span-3 rounded-[2rem] border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm">
                <p className="text-lg font-medium text-slate-900">No colleges found</p>
                <p className="mt-2 text-sm text-slate-500">
                  Try adjusting your search, location, or fee filters.
                </p>
              </div>
              )
            : colleges.map((college, index) =>
                college.id ? (
                  <Link key={String(college.id)} href={`/college/${college.id}`} className="block">
                    <Card
                      title={college.name ?? "Untitled college"}
                      badge={
                        <span className="rounded-full bg-yellow-50 px-3 py-1 text-xs font-semibold text-yellow-800 ring-1 ring-yellow-200">
                          {formatRating(college.rating)} ★
                        </span>
                      }
                      style={{ animationDelay: `${index * 70}ms` }}
                      className="animate-rise cursor-pointer"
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
                          <span className="font-medium text-slate-800">
                            {formatFees(college.fees)}
                          </span>
                        </div>
                      </div>
                    </Card>
                  </Link>
                ) : (
                  <Card
                    key={`${college.name}-${index}`}
                    title={college.name ?? "Untitled college"}
                    badge={
                      <span className="rounded-full bg-yellow-50 px-3 py-1 text-xs font-semibold text-yellow-800 ring-1 ring-yellow-200">
                        {formatRating(college.rating)} ★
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
                        <span className="font-medium text-slate-800">
                          {formatFees(college.fees)}
                        </span>
                      </div>
                    </div>
                  </Card>
                )
              )}
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              Compare colleges
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select any two colleges and compare the core details side by side.
            </p>
          </div>
          <Link
            href="/compare"
            className="text-sm font-medium text-slate-700 transition hover:text-slate-900"
          >
            Open compare page →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <label>
            <span className="mb-2 block text-sm font-medium text-slate-700">
              First college
            </span>
            <select
              suppressHydrationWarning
              value={compareIds.left}
              onChange={(event) =>
                setCompareIds((current) => ({ ...current, left: event.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-300 focus:ring-4 focus:ring-slate-200"
            >
              <option value="">Select a college</option>
              {selectableColleges.map((college) => (
                <option key={String(college.id)} value={String(college.id)}>
                  {college.name ?? `College ${college.id}`}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="mb-2 block text-sm font-medium text-slate-700">
              Second college
            </span>
            <select
              suppressHydrationWarning
              value={compareIds.right}
              onChange={(event) =>
                setCompareIds((current) => ({ ...current, right: event.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-300 focus:ring-4 focus:ring-slate-200"
            >
              <option value="">Select a college</option>
              {selectableColleges.map((college) => (
                <option key={String(college.id)} value={String(college.id)}>
                  {college.name ?? `College ${college.id}`}
                </option>
              ))}
            </select>
          </label>
        </div>

        {compareError ? (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 animate-scale-in">
            {compareError}
          </div>
        ) : null}

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-y-3">
            <thead>
              <tr className="text-left text-xs uppercase tracking-[0.18em] text-slate-500">
                <th className="px-4 py-2">Metric</th>
                <th className="px-4 py-2">College 1</th>
                <th className="px-4 py-2">College 2</th>
                <th className="px-4 py-2">Insight</th>
              </tr>
            </thead>
            <tbody>
              {compareLoading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <tr key={index} className="animate-pulse">
                    <td className="px-4 py-3">
                      <div className="h-4 w-24 rounded-full bg-slate-200" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="h-10 rounded-2xl bg-slate-100" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="h-10 rounded-2xl bg-slate-100" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="h-4 w-28 rounded-full bg-slate-200" />
                    </td>
                  </tr>
                ))
              ) : compareRows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-sm text-slate-500">
                    Select two colleges to view the comparison.
                  </td>
                </tr>
              ) : (
                compareRows.map((row) => (
                  <tr key={row.label} className="transition-all duration-300">
                    <td className="px-4 py-3 font-medium text-slate-700">{row.label}</td>
                    <td className="px-4 py-3">
                      <div
                        className={`rounded-2xl border px-4 py-3 transition-all duration-300 ${
                          row.highlightLeft
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        {row.left}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div
                        className={`rounded-2xl border px-4 py-3 transition-all duration-300 ${
                          row.highlightRight
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        {row.right}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">{row.helper}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
