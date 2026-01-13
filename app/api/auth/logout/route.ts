import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { sha256Base64Url } from "@/lib/security";

const SESSION_COOKIE = "session";

export async function POST() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value?.trim();

  if (token) {
    const tokenHash = sha256Base64Url(token);
    await prisma.session.delete({ where: { tokenHash } }).catch(() => {});
  }

  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });

  return NextResponse.json({ ok: true });
}
