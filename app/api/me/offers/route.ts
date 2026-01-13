import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth";

export async function GET(req: Request) {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = (searchParams.get("status") || "active").toLowerCase();

  const now = new Date();

  const where: any = {
    authorId: userId,
  };

  // "active" = Startdatum liegt in der Zukunft
  if (status === "active") {
    where.startDate = { gte: now };
  }

  const offers = await prisma.offer.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      destination: true,
      startDate: true,
      endDate: true,
      priceCents: true,
      currency: true,
      imageSrc: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ offers }, { status: 200 });
}
