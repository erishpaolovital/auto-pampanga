"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { token } from "@/lib/data";
import { supabaseAdmin } from "@/lib/supabase";

export async function routeRequest(fd: FormData) {
  await requireAdmin();
  const requestId = String(fd.get("request_id") ?? "");
  const shopIds = fd.getAll("shop_id").map(String).slice(0, 3);
  if (!requestId || shopIds.length === 0) return;
  const db = supabaseAdmin();
  await db.from("quote_routes").insert(
    shopIds.map((shop_id) => ({ quote_request_id: requestId, shop_id, sent_via: "manual", token: token() })),
  );
  await db.from("quote_requests").update({ status: "routed" }).eq("id", requestId).eq("status", "new");
  revalidatePath("/admin");
}

export async function makeClaimLink(fd: FormData) {
  await requireAdmin();
  const shopId = String(fd.get("shop_id") ?? "");
  if (!shopId) return;
  const db = supabaseAdmin();
  const { data: open } = await db.from("claims").select("id").eq("shop_id", shopId).in("status", ["sent", "opened"]).maybeSingle();
  if (!open) await db.from("claims").insert({ shop_id: shopId, token: token() });
  revalidatePath("/admin");
}

export async function closeRequest(fd: FormData) {
  await requireAdmin();
  const requestId = String(fd.get("request_id") ?? "");
  await supabaseAdmin().from("quote_requests").update({ status: "cancelled" }).eq("id", requestId);
  revalidatePath("/admin");
}
