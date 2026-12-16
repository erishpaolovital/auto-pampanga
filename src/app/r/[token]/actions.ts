"use server";

import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";

function num(v: FormDataEntryValue | null) {
  const n = Number(String(v ?? "").replace(/[^0-9]/g, ""));
  return n > 0 ? n : null;
}

export async function replyToRequest(fd: FormData) {
  const token = String(fd.get("token") ?? "");
  const declined = fd.get("decline") === "yes";
  const db = supabaseAdmin();
  const { data: route } = await db
    .from("quote_routes")
    .select("id, quote_request_id, replied_at")
    .eq("token", token)
    .maybeSingle();
  if (!route || route.replied_at) redirect(`/r/${token}`);

  const min = num(fd.get("min"));
  const max = num(fd.get("max"));
  await db
    .from("quote_routes")
    .update({
      replied_at: new Date().toISOString(),
      declined,
      quoted_min_php: declined ? null : min,
      quoted_max_php: declined ? null : (max ?? min),
      reply_message: declined ? null : String(fd.get("message") ?? "").trim().slice(0, 500) || null,
    })
    .eq("id", route.id);
  if (!declined) {
    await db.from("quote_requests").update({ status: "answered" }).eq("id", route.quote_request_id).eq("status", "routed");
  }
  redirect(`/r/${token}`);
}
