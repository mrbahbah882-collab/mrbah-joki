import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "../_auth";

export const dynamic = "force-dynamic";

/** Daftar order untuk admin. Filter: ?status=BARU&...&q=kode/nama */
export async function GET(req: NextRequest) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Tidak diizinkan. Login dulu." }, { status: 401 });
  }
  const sp = req.nextUrl.searchParams;
  const status = sp.get("status") ?? "";
  const q = (sp.get("q") ?? "").trim();
  const validStatus = ["BARU", "DIKERJAKAN", "SELESAI", "DIBATALKAN"];
  const orders = await prisma.order.findMany({
    where: {
      ...(validStatus.includes(status) ? { status: status as never } : {}),
      ...(q
        ? {
            OR: [
              { code: { contains: q, mode: "insensitive" } },
              { customerName: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { service: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return NextResponse.json({
    orders: orders.map((o) => ({
      id: o.id,
      code: o.code,
      customerName: o.customerName,
      waNumber: o.waNumber,
      serviceName: o.service.name,
      title: o.title,
      description: o.description,
      deadline: o.deadline.toISOString(),
      fileUrl: o.fileUrl,
      quantity: o.quantity,
      speed: o.speed,
      estimatedPrice: o.estimatedPrice,
      status: o.status,
      adminNote: o.adminNote,
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt.toISOString(),
    })),
  });
}
