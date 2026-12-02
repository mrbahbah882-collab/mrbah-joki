import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/** Daftar layanan aktif (publik) — dipakai landing + kalkulator + form order. */
export async function GET() {
  const services = await prisma.service.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      basePrice: true,
      perUnitPrice: true,
      unit: true,
      defaultQty: true,
      maxQty: true,
      startingPrice: true,
    },
  });
  return NextResponse.json({ services });
}
