import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { adminCookieHeader, signAdminSession, verifyAdminPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

const loginSchema = z.object({ password: z.string().min(1) });

/** Login admin: password dari env ADMIN_PASSWORD. */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body harus JSON." }, { status: 400 });
  }
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Password wajib diisi." }, { status: 400 });
  }
  if (!verifyAdminPassword(parsed.data.password)) {
    return NextResponse.json({ error: "Password salah." }, { status: 401 });
  }
  const token = await signAdminSession();
  const res = NextResponse.json({ ok: true });
  res.headers.set("Set-Cookie", adminCookieHeader(token));
  return res;
}
