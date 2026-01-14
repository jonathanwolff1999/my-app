import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: Request) {
  const url = new URL(req.url);
  const rail = url.searchParams.get("rail") ?? "default";
  const take = Number(url.searchParams.get("take") ?? 20);

  // DEFAULT
  if (rail === "default") {
    const offers = await prisma.offer.findMany({ take });
    return NextResponse.json(offers);
  }

  // TEUERSTE / GÜNSTIGSTE
  if (rail === "expensive" || rail === "cheap") {
    const offers = await prisma.offer.findMany({
      take,
      orderBy: { priceCents: rail === "expensive" ? "desc" : "asc" },
    });
    return NextResponse.json(offers);
  }

  // LÄNGSTER URLAUB (endDate-startDate) -> in JS sortieren
  if (rail === "longest") {
    const candidates = await prisma.offer.findMany({
      take: 200,
      where: { startDate: { not: null }, endDate: { not: null } },
    });

    const sorted = candidates
      .map((o) => ({
        o,
        nights:
          o.startDate && o.endDate
            ? Math.max(
                0,
                Math.round(
                  (new Date(o.endDate).getTime() - new Date(o.startDate).getTime()) /
                    86400000
                )
              )
            : 0,
      }))
      .sort((a, b) => b.nights - a.nights)
      .slice(0, take)
      .map((x) => x.o);

    return NextResponse.json(sorted);
  }

  // BELIEBTESTE (Proxy: destination Häufigkeit)
  if (rail === "popular" || rail === "region-popular") {
    // region-popular ist erstmal identisch (Fallback),
    // bis du echte Region-Logik hast.
    const groups = await prisma.offer.groupBy({
      by: ["destination"],
      where: { destination: { not: null } },
      _count: { destination: true },
      orderBy: { _count: { destination: "desc" } },
      take: 8,
    });

    const top = groups.map((g) => g.destination).filter(Boolean) as string[];

    const offers = await prisma.offer.findMany({
      where: { destination: { in: top } },
      take,
    });

    // Optional: stabilisieren -> sortiere nach top-destination Reihenfolge
    const rank = new Map(top.map((d, i) => [d, i]));
    offers.sort((a, b) => (rank.get(a.destination ?? "") ?? 999) - (rank.get(b.destination ?? "") ?? 999));

    return NextResponse.json(offers);
  }

  // Fallback
  const offers = await prisma.offer.findMany({ take });
  return NextResponse.json(offers);
}

