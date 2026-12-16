import "server-only";
import { randomBytes } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase";

export const CITY_SLUG = "san-fernando-pampanga";

export type ShopCard = {
  id: string;
  slug: string;
  name: string;
  status: "listed" | "verified" | "claimed" | "closed";
  plan: "free" | "featured";
  last_verified_at: string | null;
  barangay: string | null;
  cover: string | null;
  price: { service: string; min_php: number | null; max_php: number | null } | null;
};

export function token() {
  return randomBytes(12).toString("base64url");
}

export function photoUrl(path: string) {
  return `${process.env.SUPABASE_URL}/storage/v1/object/public/shop-photos/${path}`;
}

export function peso(min: number | null, max: number | null) {
  const f = (n: number) => `₱${n.toLocaleString("en-PH")}`;
  if (min && max && min !== max) return `${f(min)} to ${f(max)}`;
  if (min || max) return f((min ?? max)!);
  return "";
}

export function shortDate(iso: string | null) {
  if (!iso) return "";
  return new Date(`${iso.slice(0, 10)}T00:00:00+08:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Manila",
  });
}

const RANK = { featured: 0, claimed: 1, verified: 2, listed: 3, closed: 4 } as const;

export function rankShops<T extends { status: ShopCard["status"]; plan: ShopCard["plan"] }>(shops: T[]) {
  return [...shops].sort((a, b) => {
    const ra = a.plan === "featured" ? RANK.featured : RANK[a.status];
    const rb = b.plan === "featured" ? RANK.featured : RANK[b.status];
    return ra - rb;
  });
}

export async function categoriesWithCounts() {
  const db = supabaseAdmin();
  const { data: cats } = await db.from("categories").select("id, name, slug").order("id");
  const { data: links } = await db
    .from("shop_categories")
    .select("category_id, shops!inner(status)")
    .neq("shops.status", "closed");
  return (cats ?? []).map((c) => ({
    ...c,
    count: (links ?? []).filter((l) => l.category_id === c.id).length,
  }));
}

export async function shopsInCategory(slug: string): Promise<{ name: string; shops: ShopCard[] } | null> {
  const db = supabaseAdmin();
  const { data: cat } = await db.from("categories").select("id, name").eq("slug", slug).maybeSingle();
  if (!cat) return null;
  const { data } = await db
    .from("shops")
    .select(
      "id, slug, name, status, plan, last_verified_at, barangays(name), shop_categories!inner(category_id), photos(storage_path, kind), shop_prices(min_php, max_php, services(name))",
    )
    .eq("shop_categories.category_id", cat.id)
    .neq("status", "closed");
  const shops: ShopCard[] = (data ?? []).map((s) => {
    const photos = (s.photos ?? []) as { storage_path: string; kind: string }[];
    const cover = photos.find((p) => p.kind === "storefront") ?? photos[0];
    const prices = (s.shop_prices ?? []) as unknown as {
      min_php: number | null;
      max_php: number | null;
      services: { name: string } | null;
    }[];
    const p = prices[0];
    return {
      id: s.id,
      slug: s.slug,
      name: s.name,
      status: s.status,
      plan: s.plan,
      last_verified_at: s.last_verified_at,
      barangay: (s.barangays as unknown as { name: string } | null)?.name ?? null,
      cover: cover ? photoUrl(cover.storage_path) : null,
      price: p ? { service: p.services?.name ?? "", min_php: p.min_php, max_php: p.max_php } : null,
    };
  });
  return { name: cat.name, shops: rankShops(shops) };
}

export async function shopBySlug(slug: string) {
  const db = supabaseAdmin();
  const { data } = await db
    .from("shops")
    .select(
      "id, slug, name, address, status, plan, last_verified_at, claimed_at, phone, messenger_url, facebook_url, hours, payment_methods, specialties, barangays(name), shop_categories(categories(name, slug)), photos(storage_path, kind, is_public), shop_prices(min_php, max_php, vehicle_note, services(name))",
    )
    .eq("slug", slug)
    .maybeSingle();
  return data;
}
