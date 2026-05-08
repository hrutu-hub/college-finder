import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, clearSessionCookie, deleteSession } from "../../../../lib/auth";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  if (token) {
    await deleteSession(token);
  }

  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
