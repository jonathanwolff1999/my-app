import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { SEASON_PROFILE } from "@/lib/season_profile";

const prisma = new PrismaClient();

export async function GET(req: Request) {
    const url = new URL(req.url);
    const limit = Number(url.searchParams.get("limit") ?? "12");
    const month = new Date().getMonth() + 1; // 1-12
const offers = await prisma.offer.findMany({
    where: {
      startDate: {
        gte: new Date(),
      },
    },
    take: 100, // candidate pool
  });

  const ranked = offers
    .map((o) => ({
      offer: o,
      score: scoreOffer(o, month),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.offer);

  return NextResponse.json(ranked);
}

function scoreOffer(offer: any, month: number) {
  let score = 0;

  if (offer.destination && SEASON_PROFILE[offer.destination]) {
    if (SEASON_PROFILE[offer.destination].includes(month)) {
      score += 30;
    }
  }

  if (offer.priceCents < 20000) score += 25;
  else if (offer.priceCents < 40000) score += 15;
  else score += 5;

  const ageDays =
    (Date.now() - new Date(offer.createdAt).getTime()) / 86400000;

  if (ageDays > 30) score += 15;
  else if (ageDays > 7) score += 8;

  return score;
}