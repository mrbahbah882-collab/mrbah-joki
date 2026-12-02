import { NextResponse, type NextRequest } from "next/server";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { estimatePrice, formatRupiah, formatTanggal, isSpeedKey, SPEEDS, type SpeedKey } from "@/lib/pricing";
import { orderWaMessage, waLink } from "@/lib/wa";

export const dynamic = "force-dynamic";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // tanpa 0/O/1/I yang membingungkan

function generateCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return `MRB-${code}`;
}

const orderSchema = z.object({
  customerName: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  waNumber: z
    .string()
    .trim()
    .min(9, "Nomor WhatsApp tidak valid")
    .max(16)
    .regex(/^[0-9+ ]+$/, "Nomor WhatsApp hanya boleh angka"),
  serviceId: z.string().min(1, "Pilih layanan dulu"),
  title: z.string().trim().min(3, "Judul tugas minimal 3 karakter").max(200),
  description: z.string().trim().min(3, "Deskripsi minimal 3 karakter").max(5000),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format deadline tidak valid"),
  fileUrl: z.string().trim().url("Link file tidak valid").optional().or(z.literal("")),
  quantity: z.number().int().min(1, "Jumlah minimal 1"),
  speed: z.string().refine(isSpeedKey, "Kecepatan tidak valid"),
});

function normalizeWaNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  if (digits.startsWith("8")) return "62" + digits;
  return digits;
}

/** Buat order baru. Mengembalikan kode unik + tautan WhatsApp ke admin. */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body harus JSON." }, { status: 400 });
  }
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data order tidak valid." },
      { status: 400 },
    );
  }
  const data = parsed.data;

  const deadline = new Date(`${data.deadline}T00:00:00+07:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (deadline < today) {
    return NextResponse.json({ error: "Deadline tidak boleh tanggal yang sudah lewat." }, { status: 400 });
  }

  const service = await prisma.service.findUnique({ where: { id: data.serviceId } });
  if (!service || !service.active) {
    return NextResponse.json({ error: "Layanan tidak ditemukan atau sedang nonaktif." }, { status: 400 });
  }
  const quantity = Math.min(data.quantity, service.maxQty);
  const speed = data.speed as SpeedKey;
  const estimatedPrice = estimatePrice(service.basePrice, service.perUnitPrice, quantity, speed);

  const waNumber = normalizeWaNumber(data.waNumber);
  if (waNumber.length < 10 || waNumber.length > 15) {
    return NextResponse.json({ error: "Nomor WhatsApp tidak valid." }, { status: 400 });
  }

  // Kode unik — coba ulang bila bentrok (sangat jarang).
  let code = "";
  let created: Awaited<ReturnType<typeof prisma.order.create>> | null = null;
  for (let attempt = 0; attempt < 5 && !created; attempt++) {
    code = generateCode();
    try {
      created = await prisma.order.create({
        data: {
          code,
          customerName: data.customerName,
          waNumber,
          serviceId: service.id,
          title: data.title,
          description: data.description,
          deadline,
          fileUrl: data.fileUrl || null,
          quantity,
          speed,
          estimatedPrice,
        },
      });
    } catch (e) {
      const err = e as { code?: string };
      if (err.code !== "P2002") throw e; // bukan bentrok kode unik → lempar
    }
  }
  if (!created) {
    return NextResponse.json({ error: "Gagal membuat kode order, coba lagi." }, { status: 500 });
  }

  const message = orderWaMessage({
    code,
    serviceName: service.name,
    title: data.title,
    quantity,
    unit: service.unit,
    speedLabel: SPEEDS[speed].label,
    estimatedPrice: formatRupiah(estimatedPrice),
    deadline: formatTanggal(deadline),
    customerName: data.customerName,
  });

  return NextResponse.json(
    {
      code,
      estimatedPrice,
      waUrl: waLink(message),
      order: {
        code,
        customerName: created.customerName,
        serviceName: service.name,
        title: created.title,
        quantity,
        speed,
        deadline: created.deadline.toISOString(),
        estimatedPrice,
        status: created.status,
      },
    },
    { status: 201 },
  );
}

/** Lacak order dari kode (publik): GET /api/orders?code=MRB-XXXXXX */
export async function GET(req: NextRequest) {
  const code = (req.nextUrl.searchParams.get("code") ?? "").trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: "Parameter code wajib diisi." }, { status: 400 });
  }
  const order = await prisma.order.findUnique({
    where: { code },
    include: { service: { select: { name: true } } },
  });
  if (!order) {
    return NextResponse.json({ error: "Order tidak ditemukan. Periksa lagi kodenya." }, { status: 404 });
  }
  return NextResponse.json({
    order: {
      code: order.code,
      customerName: order.customerName,
      serviceName: order.service.name,
      title: order.title,
      description: order.description,
      deadline: order.deadline.toISOString(),
      fileUrl: order.fileUrl,
      quantity: order.quantity,
      speed: order.speed,
      estimatedPrice: order.estimatedPrice,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
    },
  });
}
