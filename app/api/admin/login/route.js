import { NextResponse } from "next/server";
import { COOKIE_NAME, createSessionToken, verifyAdminPin } from "../../../../lib/auth";

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 }); }
  if (!verifyAdminPin(body.pin)) return NextResponse.json({ error: "Incorrect PIN." }, { status: 401 });
  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(COOKIE_NAME, createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 8 * 60 * 60,
  });
  return response;
}
