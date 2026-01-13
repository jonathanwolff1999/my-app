import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth";

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const paymentInfo = await prisma.paymentInfo.findUnique({
    where: { userId },
    select: { paypalEmail: true, iban: true, accountHolder: true },
  });

  return NextResponse.json({ paymentInfo }, { status: 200 });
}

export async function PUT(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const paypalEmail =
    typeof body.paypalEmail === "string" ? body.paypalEmail.trim().toLowerCase() : null;
  const iban =
    typeof body.iban === "string" ? body.iban.trim().replace(/\s+/g, "") : null;
  const accountHolder =
    typeof body.accountHolder === "string" ? body.accountHolder.trim() : null;

  if (paypalEmail && !paypalEmail.includes("@")) {
    return NextResponse.json({ error: "Invalid PayPal email" }, { status: 400 });
  }
  if (iban && iban.length < 12) {
    return NextResponse.json({ error: "Invalid IBAN" }, { status: 400 });
  }

  const paymentInfo = await prisma.paymentInfo.upsert({
    where: { userId },
    update: { paypalEmail, iban, accountHolder },
    create: { userId, paypalEmail, iban, accountHolder },
    select: { paypalEmail: true, iban: true, accountHolder: true },
  });

  return NextResponse.json({ paymentInfo }, { status: 200 });
}
