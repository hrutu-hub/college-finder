"use client";

import { useEffect, useMemo, useState } from "react";
import { Card } from "../../components/Card";
import { SaveActionButton } from "../../components/SaveActionButton";
import { buildCompareRows, type CompareRow } from "../../lib/college-ui";
import type { College } from "../../services/colleges";
import { fetchCollegeById, fetchColleges } from "../../services/colleges";

function CollegeSelect({
  label,
  value,
  onChange,
  search,
  onSearchChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  options: College[];
}) {
  return (
    <Card title={label} className="animate-slide-up">
      <div className="space-y-4">
        <input
          suppressHydrationWarning
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search college..."
          className="w-full rounded-2xl border border-blue-100 bg-white px-4 py-3 text-sm outline-none transition-all duration-300 focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
        />
        <select
          suppressHydrationWarning
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-2xl border border-blue-100 bg-white px-4 py-3 text-sm outline-none transition-all duration-300 focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
        >
          <option value="">Select college</option>
          {options.map((college) => (
            <option key={String(college.id)} value={String(college.id)}>
              {college.name ?? `College ${college.id}`}
            </option>
          ))}
        </select>
      </div>
    </Card>
  );
}

export default function ComparePage() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [leftSearch, setLeftSearch] = useState("");
  const [rightSearch, setRightSearch] = useState("");
  const [leftId, setLeftId] = useState("");
  const [rightId, setRightId] = useState("");
  const [leftCollege, setLeftCollege] = useState<College | null>(null);
  const [rightCollege, setRightCollege] = useState<College | null>(null);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareError, setCompareError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadColleges() {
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

    loadColleges();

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

  const filteredLeft = useMemo(
    () =>
      selectableColleges.filter((college) =>
        (college.name ?? "").toLowerCase().includes(leftSearch.toLowerCase())
      ),
    [leftSearch, selectableColleges]
  );

  const filteredRight = useMemo(
    () =>
      selectableColleges.filter((college) =>
        (college.name ?? "").toLowerCase().includes(rightSearch.toLowerCase())
      ),
    [rightSearch, selectableColleges]
  );

  useEffect(() => {
    if (filteredLeft.length && !leftId) {
      setLeftId(String(filteredLeft[0].id));
    }
  }, [filteredLeft, leftId]);

  useEffect(() => {
    if (filteredRight.length && !rightId) {
      setRightId(String(filteredRight[0].id));
    }
  }, [filteredRight, rightId]);

  useEffect(() => {
    if (!leftId || !rightId) {
      setLeftCollege(null);
      setRightCollege(null);
      setCompareError("");
      return;
    }

    let active = true;

    async function loadComparison() {
      setCompareLoading(true);
      setCompareError("");

      const [left, right] = await Promise.all([
        fetchCollegeById(leftId),
        fetchCollegeById(rightId),
      ]);

      if (!active) return;

      if (!left.success || !left.data || !right.success || !right.data) {
        setLeftCollege(null);
        setRightCollege(null);
        setCompareError(
          left.error?.message ?? right.error?.message ?? "Unable to compare colleges."
        );
        setCompareLoading(false);
        return;
      }

      setLeftCollege(left.data);
      setRightCollege(right.data);
      setCompareLoading(false);
    }

    loadComparison();

    return () => {
      active = false;
    };
  }, [leftId, rightId]);

  const rows = useMemo<CompareRow[]>(() => {
    if (!leftCollege || !rightCollege) return [];
    return buildCompareRows(leftCollege, rightCollege);
  }, [leftCollege, rightCollege]);

  return (
    <section className="space-y-6 animate-fade-in">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
              Compare
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Side-by-side comparison
            </h1>
            <p className="text-sm text-slate-600">
              Choose two colleges and review fees, placement, ratings, and more.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <SaveActionButton
              kind="comparison"
              leftCollegeId={leftId}
              rightCollegeId={rightId}
              label="Save comparison"
              className="bg-slate-900 text-white hover:bg-slate-800"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <CollegeSelect
          label="First college"
          value={leftId}
          onChange={setLeftId}
          search={leftSearch}
          onSearchChange={setLeftSearch}
          options={filteredLeft}
        />
        <CollegeSelect
          label="Second college"
          value={rightId}
          onChange={setRightId}
          search={rightSearch}
          onSearchChange={setRightSearch}
          options={filteredRight}
        />
      </div>

      {error ? (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 animate-scale-in">
          {error}
        </div>
      ) : null}

      {compareError ? (
        <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 animate-scale-in">
          {compareError}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6 animate-slide-up">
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
            {isLoading || compareLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <tr key={index} className="animate-pulse">
                  <td className="px-4 py-3">
                    <div className="h-4 w-24 rounded-full bg-gradient-to-r from-blue-100 via-slate-100 to-indigo-100 animate-shimmer" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="h-10 rounded-2xl bg-gradient-to-r from-blue-50 via-slate-50 to-indigo-50 animate-shimmer" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="h-10 rounded-2xl bg-gradient-to-r from-blue-50 via-slate-50 to-indigo-50 animate-shimmer" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="h-4 w-28 rounded-full bg-gradient-to-r from-blue-100 via-slate-100 to-indigo-100 animate-shimmer" />
                  </td>
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-sm text-slate-500">
                  Select two colleges to view the comparison.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.label} className="transition-all duration-300">
                  <td className="px-4 py-3 font-medium text-slate-700">{row.label}</td>
                  <td className="px-4 py-3">
                    <div
                      className={`rounded-2xl border px-4 py-3 transition-all duration-300 ${
                        row.highlightLeft
                          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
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
                          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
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
    </section>
  );
}
