import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const offers = await prisma.offer.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json(offers); // <- auch bei leerer DB: []
  } catch (e) {
    console.error("GET /api/offers failed:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
