import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_: Request, ctx: Ctx) {
  const { id } = await ctx.params;

  const offer = await prisma.offer.findUnique({ where: { id } });
  if (!offer) {
    return NextResponse.json({ error: "Offer nicht gefunden." }, { status: 404 });
  }

  return NextResponse.json(offer);
}

export async function PATCH(req: Request, ctx: Ctx) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Nicht eingeloggt." }, { status: 401 });
  }

  const { id } = await ctx.params;

  const offer = await prisma.offer.findUnique({
    where: { id },
    select: { id: true, userId: true },
  });

  if (!offer) {
    return NextResponse.json({ error: "Offer nicht gefunden." }, { status: 404 });
  }

  if (offer.userId !== userId) {
    return NextResponse.json({ error: "Keine Berechtigung." }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));

  const data: any = {};
  if (typeof body.title === "string") data.title = body.title.trim();
  if (typeof body.subtitle === "string") data.subtitle = body.subtitle.trim();
  if (typeof body.destination === "string") data.destination = body.destination.trim();
  if (typeof body.priceCents === "number" && Number.isFinite(body.priceCents)) {
    data.priceCents = Math.max(0, Math.round(body.priceCents));
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Keine gültigen Felder." }, { status: 400 });
  }

  const updated = await prisma.offer.update({ where: { id }, data });
  return NextResponse.json({ ok: true, offer: updated });
}
