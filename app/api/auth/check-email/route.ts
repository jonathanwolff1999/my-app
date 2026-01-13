import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    const e = String(email ?? "").trim().toLowerCase();

    if (!e) return NextResponse.json({ error: "Email required" }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { email: e }, select: { id: true } });
    return NextResponse.json({ exists: !!user });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
