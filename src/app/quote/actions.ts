"use server";

import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { CITY_SLUG } from "@/lib/data";
import { slugify } from "@/lib/reference";

export type FormState = { error?: string };

function text(fd: FormData, key: string) {
  const v = fd.get(key);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

export async function createQuote(_prev: FormState, fd: FormData): Promise<FormState> {
  const problem = text(fd, "problem");
  const phone = text(fd, "phone");
  if (!problem || !phone) return { error: "Please describe the problem and add your mobile number." };
  if (!/^(\+?63|0)9\d{2}[\s-]?\d{3}[\s-]?\d{4}$/.test(phone))
    return { error: "Please enter a Philippine mobile number, like 0917 123 4567." };
  if (fd.get("consent") !== "yes") return { error: "Please agree to share your request with shops." };

  const db = supabaseAdmin();
  const { data: city } = await db.from("cities").select("id").eq("slug", CITY_SLUG).single();
  if (!city) return { error: "Something went wrong. Please try again." };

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

  let categoryId: number | null = null;
  const service = text(fd, "service");
  if (service) {
    const { data } = await db.from("categories").select("id").eq("slug", service).maybeSingle();
    categoryId = data?.id ?? null;
  }

  let chosenShopId: string | null = null;
  const shopSlug = text(fd, "shop");
  if (shopSlug) {
    const { data } = await db.from("shops").select("id").eq("slug", shopSlug).maybeSingle();
    chosenShopId = data?.id ?? null;
  }

  const year = Number(text(fd, "vehicle_year"));
  const { data: req, error } = await db
    .from("quote_requests")
    .insert({
      city_id: city.id,
      barangay_id: barangayId,
      category_id: categoryId,
      vehicle_make: text(fd, "vehicle_make"),
      vehicle_model: text(fd, "vehicle_model"),
      vehicle_year: year >= 1970 && year <= 2030 ? year : null,
      problem,
      driver_name: text(fd, "name"),
      driver_phone: phone,
      consent_at: new Date().toISOString(),
      chosen_shop_id: chosenShopId,
    })
    .select("id")
    .single();
  if (error || !req) return { error: "We couldn't send your request. Please try again." };

  redirect(`/quote/${req.id}?new=1`);
}
