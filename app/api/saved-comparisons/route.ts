import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "../../../lib/admin-supabase";
import { getCurrentUser } from "../../../lib/auth";
import { normalizeCollege, type CollegeRow } from "../../../services/colleges";

async function readBody(request: NextRequest) {
  try {
    return (await request.json()) as {
      leftCollegeId?: string | number;
      rightCollegeId?: string | number;
    };
  } catch {
    return null;
  }
}

function makePairKey(leftCollegeId: string | number, rightCollegeId: string | number) {
  return [String(leftCollegeId), String(rightCollegeId)].sort().join("__");
}

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request);
  const adminSupabase = getAdminSupabase();
  const savedComparisonsTable = adminSupabase.from("saved_comparisons") as any;
  const collegesTable = adminSupabase.from("colleges") as any;

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: savedRowsRaw, error: savedError } = await savedComparisonsTable
    .select("id, left_college_id, right_college_id, pair_key, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  const savedRows = (savedRowsRaw ?? []) as Array<{
    id: string;
    pair_key: string;
    left_college_id: string | number;
    right_college_id: string | number;
    created_at: string | null;
  }>;

  if (savedError) {
    return NextResponse.json({ error: "Unable to load saved comparisons." }, { status: 500 });
  }

  const collegeIds = Array.from(
    new Set(
      (savedRows ?? [])
        .flatMap((row) => [String(row.left_college_id), String(row.right_college_id)])
        .filter(Boolean)
    )
  );

  const { data: collegeRowsRaw, error: collegesError } = collegeIds.length
    ? await collegesTable.select("*").in("id", collegeIds)
    : { data: [], error: null };
  const collegeRows = (collegeRowsRaw ?? []) as CollegeRow[];

  if (collegesError) {
    return NextResponse.json({ error: "Unable to load saved comparisons." }, { status: 500 });
  }

  const collegeMap = new Map<string, ReturnType<typeof normalizeCollege>>();
  collegeRows.forEach((row) => {
    const college = normalizeCollege(row);
    if (college.id !== undefined && college.id !== null) {
      collegeMap.set(String(college.id), college);
    }
  });

  return NextResponse.json({
    items: savedRows.map((row) => ({
      id: row.id,
      created_at: row.created_at,
      pair_key: row.pair_key,
      left_college_id: row.left_college_id,
      right_college_id: row.right_college_id,
      left_college: collegeMap.get(String(row.left_college_id)) ?? null,
      right_college: collegeMap.get(String(row.right_college_id)) ?? null,
    })),
  });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request);
  const adminSupabase = getAdminSupabase();
  const savedComparisonsTable = adminSupabase.from("saved_comparisons") as any;

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await readBody(request);
  const leftCollegeId = body?.leftCollegeId;
  const rightCollegeId = body?.rightCollegeId;

  if (
    leftCollegeId === undefined ||
    rightCollegeId === undefined ||
    String(leftCollegeId).trim() === "" ||
    String(rightCollegeId).trim() === ""
  ) {
    return NextResponse.json({ error: "Both college ids are required." }, { status: 400 });
  }

  if (String(leftCollegeId) === String(rightCollegeId)) {
    return NextResponse.json({ error: "Choose two different colleges." }, { status: 400 });
  }

  const pairKey = makePairKey(leftCollegeId, rightCollegeId);

  const { error } = await savedComparisonsTable.upsert(
    {
      user_id: user.id,
      pair_key: pairKey,
      left_college_id: String(leftCollegeId),
      right_college_id: String(rightCollegeId),
    },
    {
      onConflict: "user_id,pair_key",
    }
  );

  if (error) {
    return NextResponse.json({ error: "Unable to save comparison." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentUser(request);
  const adminSupabase = getAdminSupabase();
  const savedComparisonsTable = adminSupabase.from("saved_comparisons") as any;

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const pairKey = request.nextUrl.searchParams.get("pairKey");

  if (!pairKey) {
    return NextResponse.json({ error: "pairKey is required." }, { status: 400 });
  }

  const { error } = await savedComparisonsTable.delete()
    .eq("user_id", user.id)
    .eq("pair_key", pairKey);

  if (error) {
    return NextResponse.json({ error: "Unable to remove comparison." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
