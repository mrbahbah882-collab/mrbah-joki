// Autentikasi admin MRBAH Joki: password tunggal dari env ADMIN_PASSWORD.
// Sesi berupa JWT HS256 (jose) di cookie httpOnly — tanpa auth eksternal.
import { SignJWT, jwtVerify } from "jose";
import { timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "mrbahjoki_admin";
const SESSION_MAX_AGE = 12 * 60 * 60; // 12 jam (detik)

function secretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET belum dikonfigurasi (minimal 32 karakter).");
  }
  return new TextEncoder().encode(secret);
}

function adminPassword(): string {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw new Error("ADMIN_PASSWORD belum dikonfigurasi.");
  return pw;
}

/** Bandingkan password dengan env memakai perbandingan waktu-konstan. */
export function verifyAdminPassword(input: string): boolean {
  const expected = Buffer.from(adminPassword());
  const actual = Buffer.from(input);
  if (actual.length !== expected.length) {
    // Tetap lakukan perbandingan agar waktu respons tidak membocorkan panjang.
    timingSafeEqual(expected, expected);
    return false;
  }
  return timingSafeEqual(actual, expected);
}

export async function signAdminSession(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secretKey());
}

export async function verifyAdminSession(token: string | undefined | null): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export function adminCookieHeader(token: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${ADMIN_COOKIE}=${token}; HttpOnly; Path=/; Max-Age=${SESSION_MAX_AGE}; SameSite=Lax${secure}`;
}

export function clearAdminCookieHeader(): string {
  return `${ADMIN_COOKIE}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`;
}
