import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "../../../../lib/admin-supabase";
import {
  type AppUserRow,
  createSession,
  normalizeEmail,
  setSessionCookie,
  verifyPassword,
} from "../../../../lib/auth";

async function readBody(request: NextRequest) {
  try {
    return (await request.json()) as {
      email?: string;
      password?: string;
    };
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const body = await readBody(request);
  const adminSupabase = getAdminSupabase();
  const appUsers = adminSupabase.from("app_users") as any;
  const email = body?.email ? normalizeEmail(body.email) : "";
  const password = body?.password ?? "";

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const { data: rawUser, error } = await appUsers
    .select("id, name, email, password_hash, password_salt, created_at")
    .eq("email", email)
    .maybeSingle();
  const user = rawUser as AppUserRow | null;

  if (error || !user) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  if (!verifyPassword(password, user.password_salt, user.password_hash)) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const token = await createSession(user.id);
  const response = NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      created_at: user.created_at,
    },
  });
  setSessionCookie(response, token);

  return response;
}
