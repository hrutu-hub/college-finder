import type { College } from "../services/colleges";

export type CompareRow = {
  label: string;
  left: string;
  right: string;
  helper: string;
  highlightLeft?: boolean;
  highlightRight?: boolean;
};

export function formatFees(value: College["fees"]) {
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

export function formatRating(value: College["rating"]) {
  if (value === null || value === undefined || value === "") {
    return "N/A";
  }

  return Number(value).toFixed(1);
}

export function formatPlacement(value: College["placementPercentage"]) {
  if (value === null || value === undefined || value === "") {
    return "92";
  }

  return String(value);
}

export function toNumber(
  value:
    | College["fees"]
    | College["rating"]
    | College["placementPercentage"]
    | College["placement"]
) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = Number(value);

  return Number.isNaN(parsed) ? null : parsed;
}

export function buildCompareRows(leftCollege: College, rightCollege: College): CompareRow[] {
  const leftFees = toNumber(leftCollege.fees);
  const rightFees = toNumber(rightCollege.fees);
  const leftRating = toNumber(leftCollege.rating);
  const rightRating = toNumber(rightCollege.rating);
  const leftPlacement = toNumber(leftCollege.placementPercentage ?? leftCollege.placement);
  const rightPlacement = toNumber(rightCollege.placementPercentage ?? rightCollege.placement);
  const leftLocation = leftCollege.location ?? "Not listed";
  const rightLocation = rightCollege.location ?? "Not listed";

  return [
    {
      label: "Fees",
      left: formatFees(leftCollege.fees),
      right: formatFees(rightCollege.fees),
      highlightLeft: leftFees !== null && rightFees !== null ? leftFees < rightFees : false,
      highlightRight: leftFees !== null && rightFees !== null ? rightFees < leftFees : false,
      helper:
        leftFees !== null && rightFees !== null
          ? leftFees === rightFees
            ? "Same fee"
            : "Lower is better"
          : "Compare carefully",
    },
    {
      label: "Placement %",
      left:
        leftCollege.placementPercentage ?? leftCollege.placement
          ? `${String(leftCollege.placementPercentage ?? leftCollege.placement)}%`
          : "N/A",
      right:
        rightCollege.placementPercentage ?? rightCollege.placement
          ? `${String(rightCollege.placementPercentage ?? rightCollege.placement)}%`
          : "N/A",
      highlightLeft: leftPlacement !== null && rightPlacement !== null ? leftPlacement > rightPlacement : false,
      highlightRight:
        leftPlacement !== null && rightPlacement !== null ? rightPlacement > leftPlacement : false,
      helper:
        leftPlacement !== null && rightPlacement !== null
          ? leftPlacement === rightPlacement
            ? "Same placement"
            : "Higher is better"
          : "Compare carefully",
    },
    {
      label: "Rating",
      left: formatRating(leftCollege.rating),
      right: formatRating(rightCollege.rating),
      highlightLeft:
        leftRating !== null && rightRating !== null ? leftRating > rightRating : false,
      highlightRight:
        leftRating !== null && rightRating !== null ? rightRating > leftRating : false,
      helper:
        leftRating !== null && rightRating !== null
          ? leftRating === rightRating
            ? "Same rating"
            : "Higher is better"
          : "Compare carefully",
    },
    {
      label: "Location",
      left: leftLocation,
      right: rightLocation,
      highlightLeft: leftLocation === rightLocation,
      highlightRight: leftLocation === rightLocation,
      helper: leftLocation === rightLocation ? "Same location" : "Different locations",
    },
  ];
}
