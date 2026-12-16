"use server";

import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";

export async function claimShop(fd: FormData) {
  const token = String(fd.get("token") ?? "");
  const name = String(fd.get("contact_name") ?? "").trim();
  const phone = String(fd.get("contact_phone") ?? "").trim();
  const channel = String(fd.get("lead_channel") ?? "sms");
  if (!name || !phone || !["sms", "messenger", "viber"].includes(channel)) redirect(`/claim/${token}?error=1`);

  const db = supabaseAdmin();
  const { data: claim } = await db.from("claims").select("id, shop_id, status").eq("token", token).maybeSingle();
  if (!claim || claim.status === "expired") redirect(`/claim/${token}`);
  const now = new Date().toISOString();
  if (claim.status !== "claimed") {
    await db
      .from("claims")
      .update({ status: "claimed", claimed_at: now, contact_name: name, contact_phone: phone, lead_channel: channel })
      .eq("id", claim.id);
    const { data: shop } = await db.from("shops").select("status").eq("id", claim.shop_id).single();
    // A shop we haven't visited stays unverified; claiming doesn't replace a visit.
    await db
      .from("shops")
      .update({ claimed_at: now, ...(shop?.status === "verified" ? { status: "claimed" } : {}) })
      .eq("id", claim.shop_id);
  }
  redirect(`/claim/${token}`);
}

export async function wantFeatured(fd: FormData) {
  const token = String(fd.get("token") ?? "");
  const db = supabaseAdmin();
  const { data: claim } = await db.from("claims").select("shop_id, status, contact_phone").eq("token", token).maybeSingle();
  if (!claim || claim.status !== "claimed") redirect(`/claim/${token}`);
  const { data: existing } = await db.from("featured_interest").select("id").eq("shop_id", claim.shop_id).maybeSingle();
  if (!existing) {
    await db.from("featured_interest").insert({ shop_id: claim.shop_id, contact_phone: claim.contact_phone });
  }
  redirect(`/claim/${token}?featured=1`);
}
