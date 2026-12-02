import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "../_auth";

export const dynamic = "force-dynamic";

/** Daftar semua layanan (termasuk yang nonaktif) untuk admin. */
export async function GET(req: NextRequest) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Tidak diizinkan. Login dulu." }, { status: 401 });
  }
  const services = await prisma.service.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ services });
}

const updateSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().min(3).max(1000).optional(),
  basePrice: z.number().int().min(0).optional(),
  perUnitPrice: z.number().int().min(0).optional(),
  startingPrice: z.number().int().min(0).optional(),
  active: z.boolean().optional(),
});

/** Edit harga / aktif-nonaktif satu layanan. */
export async function PUT(req: NextRequest) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Tidak diizinkan. Login dulu." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body harus JSON." }, { status: 400 });
  }
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data layanan tidak valid." }, { status: 400 });
  }
  const { id, ...data } = parsed.data;
  try {
    const service = await prisma.service.update({ where: { id }, data });
    return NextResponse.json({ ok: true, service });
  } catch {
    return NextResponse.json({ error: "Layanan tidak ditemukan." }, { status: 404 });
  }
}
