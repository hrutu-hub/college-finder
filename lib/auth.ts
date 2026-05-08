import "server-only";

import { createHash, pbkdf2Sync, randomBytes, timingSafeEqual } from "crypto";
import type { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase, hasAdminSupabaseConfig } from "./admin-supabase";

export const AUTH_COOKIE_NAME = "college_finder_session";
const PASSWORD_ITERATIONS = 120000;
const KEY_LENGTH = 64;
const DIGEST = "sha512";
const SESSION_DAYS = 30;

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  created_at?: string | null;
};

export type AppUserRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  password_salt: string;
  created_at?: string | null;
};

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  const hash = pbkdf2Sync(password, salt, PASSWORD_ITERATIONS, KEY_LENGTH, DIGEST).toString(
    "hex"
  );

  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, expectedHash: string) {
  const actualHash = hashPassword(password, salt).hash;
  const actual = Buffer.from(actualHash, "hex");
  const expected = Buffer.from(expectedHash, "hex");

  if (actual.length !== expected.length) {
    return false;
  }

  return timingSafeEqual(actual, expected);
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function createSessionToken() {
  return randomBytes(32).toString("hex");
}

export function setSessionCookie(response: NextResponse, token: string) {
  response.cookies.set(AUTH_COOKIE_NAME, token, cookieOptions());
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    ...cookieOptions(),
    maxAge: 0,
  });
}

export async function createSession(userId: string) {
  const adminSupabase = getAdminSupabase();
  const appSessions = adminSupabase.from("app_sessions") as any;
  const token = createSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();

  const { error } = await appSessions.insert({
    token_hash: tokenHash,
    user_id: userId,
    expires_at: expiresAt,
  });

  if (error) {
    throw new Error("Unable to create session.");
  }

  return token;
}

export async function deleteSession(token: string) {
  const adminSupabase = getAdminSupabase();
  const appSessions = adminSupabase.from("app_sessions") as any;
  const tokenHash = hashToken(token);

  await appSessions.delete().eq("token_hash", tokenHash);
}

export async function getCurrentUser(request: NextRequest): Promise<AuthUser | null> {
  if (!hasAdminSupabaseConfig()) {
    return null;
  }

  const adminSupabase = getAdminSupabase();
  const appSessions = adminSupabase.from("app_sessions") as any;
  const appUsers = adminSupabase.from("app_users") as any;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const tokenHash = hashToken(token);
  const now = new Date().toISOString();

  const { data: session } = await appSessions
    .select("user_id")
    .eq("token_hash", tokenHash)
    .gt("expires_at", now)
    .maybeSingle();

  if (!session?.user_id) {
    return null;
  }

  const { data: user } = await appUsers
    .select("id, name, email, created_at")
    .eq("id", session.user_id)
    .maybeSingle();

  if (!user) {
    return null;
  }

  return user as AuthUser;
}

export async function getCurrentUserId(request: NextRequest) {
  const user = await getCurrentUser(request);
  return user?.id ?? null;
}
