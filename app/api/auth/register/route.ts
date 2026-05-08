import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "../../../../lib/admin-supabase";
import {
  createSession,
  hashPassword,
  normalizeEmail,
  setSessionCookie,
} from "../../../../lib/auth";

async function readBody(request: NextRequest) {
  try {
    return (await request.json()) as {
      name?: string;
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
  const name = body?.name?.trim();
  const email = body?.email ? normalizeEmail(body.email) : "";
  const password = body?.password ?? "";

  if (!name || !email || password.length < 8) {
    return NextResponse.json(
      { error: "Name, email, and a password of at least 8 characters are required." },
      { status: 400 }
    );
  }

  const { data: existing } = await appUsers.select("id").eq("email", email).maybeSingle();

  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const { salt, hash } = hashPassword(password);

  const { data: user, error } = await appUsers
    .insert({
      name,
      email,
      password_hash: hash,
      password_salt: salt,
    })
    .select("id, name, email, created_at")
    .single();

  if (error || !user) {
    return NextResponse.json({ error: "Unable to create account." }, { status: 500 });
  }

  const token = await createSession(user.id);
  const response = NextResponse.json({ user });
  setSessionCookie(response, token);

  return response;
}
