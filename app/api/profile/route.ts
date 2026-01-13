import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth";

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ user: null }, { status: 200 });

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      avatarUrl: true,
      birthDate: true,
      newsletter: true,
      createdAt: true,
      paymentInfo: {
        select: { paypalEmail: true, iban: true, accountHolder: true },
      },
    },
  });

  return NextResponse.json({ user }, { status: 200 });
}

export async function PATCH(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const firstName = typeof body.firstName === "string" ? body.firstName.trim() : undefined;
  const lastName = typeof body.lastName === "string" ? body.lastName.trim() : undefined;
  const avatarUrl = typeof body.avatarUrl === "string" ? body.avatarUrl.trim() : undefined;
  const newsletter = typeof body.newsletter === "boolean" ? body.newsletter : undefined;

  let birthDate: Date | undefined = undefined;
  if (typeof body.birthDate === "string") {
    const d = new Date(body.birthDate);
    if (Number.isNaN(d.getTime())) {
      return NextResponse.json({ error: "Invalid birthDate" }, { status: 400 });
    }
    birthDate = d;
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(firstName !== undefined ? { firstName } : {}),
      ...(lastName !== undefined ? { lastName } : {}),
      ...(avatarUrl !== undefined ? { avatarUrl: avatarUrl || null } : {}),
      ...(newsletter !== undefined ? { newsletter } : {}),
      ...(birthDate !== undefined ? { birthDate } : {}),
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      avatarUrl: true,
      birthDate: true,
      newsletter: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ user: updated }, { status: 200 });
}
