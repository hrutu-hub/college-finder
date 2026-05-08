import type { College } from "../services/colleges";

export const examOptions = ["JEE Main", "JEE Advanced", "NEET", "CUET", "SAT"] as const;

export type ExamType = (typeof examOptions)[number];

export type RankFit = "Safe" | "Target" | "Reach";

export type RankMatch = College & {
  predictedCutoff: number;
  fit: RankFit;
  score: number;
  rationale: string;
};

const examDifficulty: Record<ExamType, number> = {
  "JEE Main": 1,
  "JEE Advanced": 0.45,
  NEET: 0.75,
  CUET: 1.15,
  SAT: 1.05,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function toNumber(value: College["fees"] | College["rating"] | College["placementPercentage"] | College["placement"]) {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function deriveQualityScore(college: College) {
  const rating = toNumber(college.rating) ?? 0;
  const placement = toNumber(college.placementPercentage ?? college.placement) ?? 0;
  const fees = toNumber(college.fees) ?? 0;

  const ratingScore = (rating / 5) * 45;
  const placementScore = (placement / 100) * 40;
  const feePenalty = clamp((fees / 500000) * 15, 0, 15);

  return clamp(ratingScore + placementScore + (10 - feePenalty), 0, 100);
}

function predictCutoff(college: College, exam: ExamType) {
  const quality = deriveQualityScore(college);
  const raw = 42000 - quality * 330;
  return Math.round(clamp(raw * examDifficulty[exam], 800, 50000));
}

function fitForRank(rank: number, cutoff: number): RankFit | null {
  if (rank <= cutoff * 0.75) return "Safe";
  if (rank <= cutoff) return "Target";
  if (rank <= cutoff * 1.25) return "Reach";
  return null;
}

export function findRankMatches(colleges: College[], exam: ExamType, rankValue: string) {
  const rank = Number(rankValue);

  if (!Number.isFinite(rank) || rank <= 0) {
    return {
      matches: [] as RankMatch[],
      rank: null as number | null,
      valid: false,
    };
  }

  const matches = colleges
    .map((college) => {
      const predictedCutoff = predictCutoff(college, exam);
      const fit = fitForRank(rank, predictedCutoff);

      if (!fit) return null;

      const gap = predictedCutoff - rank;

      return {
        ...college,
        predictedCutoff,
        fit,
        score: gap,
        rationale:
          fit === "Safe"
            ? "Well within the predicted range"
            : fit === "Target"
              ? "Comfortably in range"
              : "Stretch option worth trying",
      } satisfies RankMatch;
    })
    .filter((value): value is RankMatch => Boolean(value))
    .sort((a, b) => b.score - a.score)
    .slice(0, 24);

  return {
    matches,
    rank,
    valid: true,
  };
}

