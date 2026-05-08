import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "../../../lib/admin-supabase";
import { getCurrentUser } from "../../../lib/auth";
import { normalizeCollege, type CollegeRow } from "../../../services/colleges";

async function readBody(request: NextRequest) {
  try {
    return (await request.json()) as { collegeId?: string | number };
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request);
  const adminSupabase = getAdminSupabase();
  const savedCollegesTable = adminSupabase.from("saved_colleges") as any;
  const collegesTable = adminSupabase.from("colleges") as any;

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: savedRowsRaw, error: savedError } = await savedCollegesTable
    .select("id, college_id, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  const savedRows = (savedRowsRaw ?? []) as Array<{
    id: string;
    college_id: string | number;
    created_at: string | null;
  }>;

  if (savedError) {
    return NextResponse.json({ error: "Unable to load saved colleges." }, { status: 500 });
  }

  const collegeIds = Array.from(
    new Set((savedRows ?? []).map((row) => String(row.college_id)).filter(Boolean))
  );

  const { data: collegeRowsRaw, error: collegesError } = collegeIds.length
    ? await collegesTable.select("*").in("id", collegeIds)
    : { data: [], error: null };
  const collegeRows = (collegeRowsRaw ?? []) as CollegeRow[];

  if (collegesError) {
    return NextResponse.json({ error: "Unable to load saved colleges." }, { status: 500 });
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
      college_id: row.college_id,
      college: collegeMap.get(String(row.college_id)) ?? null,
    })),
  });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request);
  const adminSupabase = getAdminSupabase();
  const savedCollegesTable = adminSupabase.from("saved_colleges") as any;
  const collegesTable = adminSupabase.from("colleges") as any;

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await readBody(request);
  const collegeId = body?.collegeId;

  if (collegeId === undefined || collegeId === null || String(collegeId).trim() === "") {
    return NextResponse.json({ error: "collegeId is required." }, { status: 400 });
  }

  const { data: college } = await collegesTable.select("id").eq("id", collegeId).maybeSingle();

  if (!college) {
    return NextResponse.json({ error: "College not found." }, { status: 404 });
  }

  const { error } = await savedCollegesTable.upsert(
    {
      user_id: user.id,
      college_id: String(collegeId),
    },
    {
      onConflict: "user_id,college_id",
    }
  );

  if (error) {
    return NextResponse.json({ error: "Unable to save college." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentUser(request);
  const adminSupabase = getAdminSupabase();
  const savedCollegesTable = adminSupabase.from("saved_colleges") as any;

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const collegeId = request.nextUrl.searchParams.get("collegeId");

  if (!collegeId) {
    return NextResponse.json({ error: "collegeId is required." }, { status: 400 });
  }

  const { error } = await savedCollegesTable.delete()
    .eq("user_id", user.id)
    .eq("college_id", collegeId);

  if (error) {
    return NextResponse.json({ error: "Unable to remove college." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
