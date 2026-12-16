import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminHash } from "@/lib/admin";
import { btn, input, label } from "@/lib/ui";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

async function signIn(fd: FormData) {
  "use server";
  const pass = process.env.ADMIN_PASSCODE;
  if (!pass || fd.get("passcode") !== pass) redirect("/admin/login?error=1");
  (await cookies()).set(ADMIN_COOKIE, adminHash(pass), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/admin");
}

export default function Login() {
  return (
    <form action={signIn} className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-semibold">Admin</h1>
      <label className={label}>
        Passcode
        <input name="passcode" type="password" required className={input} />
      </label>
      <button className={`${btn} w-full`}>Sign in</button>
    </form>
  );
}
