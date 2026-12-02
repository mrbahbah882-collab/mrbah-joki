import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "../../_auth";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  status: z.enum(["BARU", "DIKERJAKAN", "SELESAI", "DIBATALKAN"]).optional(),
  adminNote: z.string().max(1000).nullable().optional(),
});

/** Ubah status / catatan admin satu order. */
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Tidak diizinkan. Login dulu." }, { status: 401 });
  }
  const { id } = await ctx.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body harus JSON." }, { status: 400 });
  }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }
  const data: { status?: "BARU" | "DIKERJAKAN" | "SELESAI" | "DIBATALKAN"; adminNote?: string | null } = {};
  if (parsed.data.status) data.status = parsed.data.status;
  if (parsed.data.adminNote !== undefined) data.adminNote = parsed.data.adminNote || null;
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Tidak ada yang diubah." }, { status: 400 });
  }
  try {
    const order = await prisma.order.update({ where: { id }, data });
    return NextResponse.json({ ok: true, order: { id: order.id, status: order.status, adminNote: order.adminNote } });
  } catch {
    return NextResponse.json({ error: "Order tidak ditemukan." }, { status: 404 });
  }
}
