"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase";

export async function rateShop(fd: FormData) {
  const requestId = String(fd.get("request_id") ?? "");
  const routeId = String(fd.get("route_id") ?? "");
  const rating = Number(fd.get("rating"));
  if (!requestId || !routeId || !(rating >= 1 && rating <= 5)) return;
  const review = String(fd.get("review") ?? "").trim().slice(0, 1000) || null;
  const db = supabaseAdmin();
  await db
    .from("quote_routes")
    .update({ job_done: true, rating, review })
    .eq("id", routeId)
    .eq("quote_request_id", requestId);
  await db.from("quote_requests").update({ status: "done" }).eq("id", requestId);
  revalidatePath(`/quote/${requestId}`);
}
