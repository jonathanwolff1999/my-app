import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth";

export async function POST(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);

  const newEmail =
    typeof body?.newEmail === "string" ? body.newEmail.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!newEmail || !newEmail.includes("@")) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }
  if (!password) {
    return NextResponse.json({ error: "Password required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true },
  });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return NextResponse.json({ error: "Wrong password" }, { status: 403 });

  const exists = await prisma.user.findUnique({
    where: { email: newEmail },
    select: { id: true },
  });
  if (exists) return NextResponse.json({ error: "Email already in use" }, { status: 409 });

  await prisma.user.update({
    where: { id: userId },
    data: { email: newEmail },
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}
