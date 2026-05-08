import supabase from "./supabase";

const COLLEGE_TABLES = Array.from(
  new Set(
    [
      process.env.NEXT_PUBLIC_SUPABASE_TABLE,
      "colleges",
      "college",
      "college_details",
    ].filter((value): value is string => Boolean(value))
  )
);

export type College = {
  id?: string | number;
  name?: string | null;
  location?: string | null;
  fees?: string | number | null;
  rating?: string | number | null;
  description?: string | null;
  placementPercentage?: string | number | null;
  placement?: string | number | null;
};

export type CollegeRow = {
  id?: string | number | null;
  name?: string | null;
  location?: string | null;
  fees?: string | number | null;
  rating?: string | number | null;
  description?: string | null;
  placement_percentage?: string | number | null;
  placementPercentage?: string | number | null;
  placement?: string | number | null;
};

export type CollegesQuery = {
  search?: string;
  location?: string;
  maxFees?: string | number;
};

export type CollegesResponse = {
  data: College[];
  error: { message: string; details: unknown } | null;
  empty: boolean;
  success: boolean;
};

export type CollegeResponse = {
  data: College | null;
  error: { message: string; details: unknown } | null;
  empty: boolean;
  success: boolean;
};

function normalizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function buildError(message: string, details?: unknown) {
  return {
    message,
    details: details ?? null,
  };
}

export function normalizeCollege(row: CollegeRow): College {
  const placementPercentage =
    row.placement_percentage ?? row.placementPercentage ?? row.placement ?? null;

  return {
    id: row.id ?? undefined,
    name: row.name ?? null,
    location: row.location ?? null,
    fees: row.fees ?? null,
    rating: row.rating ?? null,
    description: row.description ?? null,
    placementPercentage,
    placement: placementPercentage,
  };
}

async function queryCollegeList(
  buildQuery: (
    tableName: string
  ) => PromiseLike<{ data: CollegeRow[] | null; error: unknown | null }>
): Promise<{ data: CollegeRow[]; error: unknown | null; sawSuccessfulQuery: boolean }> {
  let lastError: unknown = null;
  let sawSuccessfulQuery = false;

  for (const tableName of COLLEGE_TABLES) {
    const { data, error } = await buildQuery(tableName);

    if (error) {
      lastError = error;
      continue;
    }

    sawSuccessfulQuery = true;

    if (data && data.length > 0) {
      return { data, error: null, sawSuccessfulQuery };
    }
  }

  if (sawSuccessfulQuery) {
    return { data: [], error: null, sawSuccessfulQuery };
  }

  return {
    data: [],
    error: lastError,
    sawSuccessfulQuery,
  };
}

export async function fetchColleges({
  search = "",
  location = "",
  maxFees,
}: CollegesQuery = {}): Promise<CollegesResponse> {
  const normalizedSearch = normalizeText(search);
  const normalizedLocation = normalizeText(location);

  if (maxFees !== undefined && maxFees !== null && maxFees !== "") {
    const numericMaxFees = Number(maxFees);

    if (Number.isNaN(numericMaxFees)) {
      return {
        data: [],
        error: buildError("maxFees must be a number."),
        empty: true,
        success: false,
      };
    }
  }

  const { data, error } = await queryCollegeList((tableName) => {
    let query = supabase.from(tableName).select("*").order("name", {
      ascending: true,
    });

    if (normalizedSearch) {
      query = query.ilike("name", `%${normalizedSearch}%`);
    }

    if (normalizedLocation) {
      query = query.ilike("location", `%${normalizedLocation}%`);
    }

    if (maxFees !== undefined && maxFees !== null && maxFees !== "") {
      query = query.lte("fees", Number(maxFees));
    }

    return query;
  });

  if (error) {
    return {
      data: [],
      error: buildError("Failed to fetch colleges.", error),
      empty: true,
      success: false,
    };
  }

  const colleges = data.map(normalizeCollege);

  return {
    data: colleges,
    error: null,
    empty: colleges.length === 0,
    success: true,
  };
}

export async function fetchCollegeById(
  id: string | number
): Promise<CollegeResponse> {
  if (!id) {
    return {
      data: null,
      error: buildError("College id is required."),
      empty: true,
      success: false,
    };
  }

  let lastError: unknown = null;
  let sawSuccessfulQuery = false;

  for (const tableName of COLLEGE_TABLES) {
    const { data, error } = await supabase
      .from(tableName)
      .select("*")
      .eq("id", id)
      .maybeSingle<CollegeRow>();

    if (error) {
      lastError = error;
      continue;
    }

    sawSuccessfulQuery = true;

    if (data) {
      return {
        data: normalizeCollege(data),
        error: null,
        empty: false,
        success: true,
      };
    }
  }

  if (lastError) {
    return {
      data: null,
      error: buildError("Failed to fetch college.", lastError),
      empty: true,
      success: false,
    };
  }

  return {
    data: null,
    error: null,
    empty: true,
    success: sawSuccessfulQuery,
  };
}
