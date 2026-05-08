import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card } from "../../../components/Card";
import { SaveActionButton } from "../../../components/SaveActionButton";
import type { College } from "../../../services/colleges";
import { fetchCollegeById } from "../../../services/colleges";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

const mockCourses = [
  "Computer Science",
  "Business Administration",
  "Data Science",
  "Design Systems",
];

const placementHighlights = [
  { label: "Top recruiters", value: "Amazon, TCS, Deloitte" },
  { label: "Average package", value: "8.4 LPA" },
  { label: "Hiring sectors", value: "Tech, Finance, Consulting" },
];

function formatFees(value: College["fees"]) {
  if (value === null || value === undefined || value === "") {
    return "Fee not listed";
  }

  const amount = Number(value);

  if (Number.isNaN(amount)) {
    return String(value);
  }

  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatRating(value: College["rating"]) {
  if (value === null || value === undefined || value === "") {
    return "N/A";
  }

  return Number(value).toFixed(1);
}

function formatPlacement(value: College["placementPercentage"]) {
  if (value === null || value === undefined || value === "") {
    return "92";
  }

  return String(value);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const response = await fetchCollegeById(id);
  const name = response.data?.name ?? "College details";

  return {
    title: `${name} | College Finder`,
  };
}

export default async function CollegeDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const response = await fetchCollegeById(id);

  if (!response.success || !response.data) {
    notFound();
  }

  const college = response.data;
  const name = college.name ?? "Untitled college";
  const location = college.location ?? "Location not listed";
  const description =
    college.description ??
    "A premium college profile with concise details, modern presentation, and useful admissions context.";
  const placementPercentage = formatPlacement(college.placementPercentage ?? college.placement);

  return (
    <section className="space-y-8">
      <div className="animate-fade-in rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-4 animate-rise">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
              College detail
            </p>
            <div className="space-y-2">
              <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
                {name}
              </h1>
              <p className="mt-3 text-lg text-slate-600">{location}</p>
            </div>
            <div className="pt-3">
              <SaveActionButton
                kind="college"
                collegeId={college.id ?? id}
                label="Save college"
              />
            </div>
          </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:w-[420px]">
              <Card
                title="Fees"
                className="animate-slide-up"
              style={{ animationDelay: "0ms" }}
            >
              <p className="text-2xl font-semibold text-slate-900">
                {formatFees(college.fees)}
              </p>
            </Card>
            <Card
              title="Rating"
              className="animate-slide-up"
              style={{ animationDelay: "80ms" }}
            >
              <p className="text-2xl font-semibold text-slate-900">
                {formatRating(college.rating)} / 5
              </p>
            </Card>
            <Card
              title="Placement"
              className="animate-slide-up"
              style={{ animationDelay: "160ms" }}
            >
              <p className="text-2xl font-semibold text-slate-900">
                {placementPercentage}%
              </p>
            </Card>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_0.9fr]">
        <Card title="About this college" className="animate-slide-up">
          <p className="text-base leading-7 text-slate-600">{description}</p>
        </Card>

        <Card title="Placement snapshot" className="animate-slide-up" style={{ animationDelay: "90ms" }}>
          <div className="space-y-4">
            {placementHighlights.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
              >
                <span className="text-sm text-slate-500">{item.label}</span>
                <span className="text-sm font-medium text-slate-900">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <Card title="Courses" className="animate-slide-up" style={{ animationDelay: "120ms" }}>
          <div className="flex flex-wrap gap-3">
            {mockCourses.map((course) => (
              <span
                key={course}
                className="rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 ring-1 ring-blue-100"
              >
                {course}
              </span>
            ))}
          </div>
        </Card>

        <Card title="Placement" className="animate-slide-up" style={{ animationDelay: "180ms" }}>
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-slate-500">Placement rate</span>
                <span className="font-medium text-slate-900">
                  {placementPercentage}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-blue-100">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500"
                  style={{ width: `${Math.min(Number(placementPercentage), 100)}%` }}
                />
              </div>
            </div>
            <p className="text-sm leading-6 text-slate-600">
              Strong placement support with structured recruiter engagement and
              career guidance.
            </p>
          </div>
        </Card>
      </div>
    </section>
  );
}
