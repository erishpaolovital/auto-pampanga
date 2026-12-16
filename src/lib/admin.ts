import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "ap_admin";

export function adminHash(passcode: string) {
  return createHash("sha256").update(`auto-pampanga:${passcode}`).digest("hex");
}

export async function isAdmin() {
  const got = (await cookies()).get(ADMIN_COOKIE)?.value ?? "";
  const pass = process.env.ADMIN_PASSCODE;
  if (!pass) return false;
  const want = adminHash(pass);
  return got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export function siteUrl() {
  return (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
