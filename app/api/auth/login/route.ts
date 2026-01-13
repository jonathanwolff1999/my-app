import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import {
  newSessionToken,
  sha256Base64Url,
  verifyPassword,
} from "@/lib/security";

const SESSION_COOKIE = "session";
const SESSION_DAYS = 14;

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  // gleiche Fehlermeldung / Timing (user enumeration erschweren)
  if (!email || !password) {
    await sleep(250);
    return NextResponse.json({ error: "Login fehlgeschlagen." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true },
  });

  if (!user) {
    await sleep(350);
    return NextResponse.json({ error: "Login fehlgeschlagen." }, { status: 401 });
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    await sleep(350);
    return NextResponse.json({ error: "Login fehlgeschlagen." }, { status: 401 });
  }

  const token = newSessionToken();
  const tokenHash = sha256Base64Url(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: { tokenHash, userId: user.id, expiresAt },
  });

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return NextResponse.json({ ok: true });
}
