import type { NextRequest } from "next/server";
import { ADMIN_COOKIE, verifyAdminSession } from "@/lib/auth";

/** Periksa cookie sesi admin pada request API. */
export async function requireAdmin(req: NextRequest): Promise<boolean> {
  return verifyAdminSession(req.cookies.get(ADMIN_COOKIE)?.value);
}
