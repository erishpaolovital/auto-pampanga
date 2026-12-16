"use server";

import { randomUUID } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase";
import { slugify } from "@/lib/reference";

export type VisitResult = { ok: true; shopSlug: string } | { ok: false; error: string };

const PHOTO_KINDS = ["storefront", "work_area", "signage", "other"] as const;

function text(fd: FormData, key: string) {
  const v = fd.get(key);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

function int(fd: FormData, key: string) {
  const v = text(fd, key);
  if (v === null) return null;
  const n = Number(v.replace(/[^0-9]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export async function saveVisit(fd: FormData): Promise<VisitResult> {
  if (!process.env.FIELD_PASSCODE || text(fd, "passcode") !== process.env.FIELD_PASSCODE) {
    return { ok: false, error: "Wrong passcode." };
  }
  const name = text(fd, "name");
  const visitedBy = text(fd, "visited_by");
  if (!name || !visitedBy) return { ok: false, error: "Shop name and your name are required." };

  const db = supabaseAdmin();
  const today = new Date().toISOString().slice(0, 10);

  const { data: city, error: cityErr } = await db
    .from("cities")
    .select("id")
    .eq("slug", "san-fernando-pampanga")
    .single();
  if (cityErr || !city) return { ok: false, error: "City San Fernando is missing. Run db/seed.sql." };

  let barangayId: number | null = null;
  const barangay = text(fd, "barangay");
  if (barangay) {
    const { data } = await db
      .from("barangays")
      .select("id")
      .eq("city_id", city.id)
      .eq("slug", slugify(barangay))
      .maybeSingle();
    barangayId = data?.id ?? null;
  }

  const shopOpen = text(fd, "shop_open") !== "no";
  const lat = Number(text(fd, "lat"));
  const lng = Number(text(fd, "lng"));
  const slug = `${slugify(name)}-${randomUUID().slice(0, 4)}`;

  const { data: shop, error: shopErr } = await db
    .from("shops")
    .insert({
      slug,
      name,
      address: text(fd, "address"),
      barangay_id: barangayId,
      city_id: city.id,
      lat: Number.isFinite(lat) && lat !== 0 ? lat : null,
      lng: Number.isFinite(lng) && lng !== 0 ? lng : null,
      phone: text(fd, "phone"),
      facebook_url: text(fd, "facebook_url"),
      hours: text(fd, "hours") ? { note: text(fd, "hours") } : null,
      payment_methods: fd.getAll("payment_methods").map(String),
      specialties: (text(fd, "specialties") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      status: shopOpen ? "verified" : "closed",
      last_verified_at: shopOpen ? today : null,
    })
    .select("id")
    .single();
  if (shopErr || !shop) return { ok: false, error: `Could not save the shop: ${shopErr?.message}` };

  const categorySlugs = fd.getAll("categories").map(String);
  if (categorySlugs.length) {
    const { data: cats } = await db.from("categories").select("id").in("slug", categorySlugs);
    if (cats?.length) {
      await db
        .from("shop_categories")
        .insert(cats.map((c) => ({ shop_id: shop.id, category_id: c.id })));
    }
  }

  const { data: visit, error: visitErr } = await db
    .from("visits")
    .insert({
      shop_id: shop.id,
      visited_on: today,
      visited_by: visitedBy,
      shop_open: shopOpen,
      spoke_to: text(fd, "spoke_to"),
      notes: text(fd, "notes"),
      claim_card_given: text(fd, "claim_card_given") === "yes",
    })
    .select("id")
    .single();
  if (visitErr || !visit) return { ok: false, error: `Could not save the visit: ${visitErr?.message}` };

  for (let i = 0; i < 3; i++) {
    const service = text(fd, `price_service_${i}`);
    const min = int(fd, `price_min_${i}`);
    const max = int(fd, `price_max_${i}`);
    if (!service || (min === null && max === null)) continue;
    const { data: svc } = await db.from("services").select("id").eq("slug", service).maybeSingle();
    if (!svc) continue;
    await db.from("shop_prices").insert({
      shop_id: shop.id,
      service_id: svc.id,
      min_php: min,
      max_php: max ?? min,
      vehicle_note: text(fd, `price_note_${i}`),
      source: "visit",
      observed_on: today,
    });
  }

  for (const kind of PHOTO_KINDS) {
    for (const file of fd.getAll(`photos_${kind}`)) {
      if (!(file instanceof File) || file.size === 0) continue;
      const path = `${shop.id}/${randomUUID()}.jpg`;
      const { error: upErr } = await db.storage
        .from("shop-photos")
        .upload(path, file, { contentType: file.type || "image/jpeg" });
      if (upErr) return { ok: false, error: `Shop saved, but a photo failed: ${upErr.message}` };
      await db.from("photos").insert({
        shop_id: shop.id,
        visit_id: visit.id,
        storage_path: path,
        kind,
        taken_on: today,
      });
    }
  }

  return { ok: true, shopSlug: slug };
}
