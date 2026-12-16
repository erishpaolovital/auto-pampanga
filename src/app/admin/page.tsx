import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin, siteUrl } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase";
import { peso, rankShops } from "@/lib/data";
import Loading from "@/components/Loading";
import CopyButton from "@/components/CopyButton";
import { btn, card } from "@/lib/ui";
import { closeRequest, makeClaimLink, routeRequest } from "./actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

type Shop = {
  id: string;
  name: string;
  slug: string;
  status: "listed" | "verified" | "claimed" | "closed";
  plan: "free" | "featured";
  phone: string | null;
  barangay_id: number | null;
  shop_categories: { category_id: number }[];
};

type Req = {
  id: string;
  status: string;
  created_at: string;
  vehicle_make: string | null;
  vehicle_model: string | null;
  vehicle_year: number | null;
  problem: string;
  driver_name: string | null;
  driver_phone: string;
  barangay_id: number | null;
  category_id: number | null;
  chosen_shop_id: string | null;
  barangays: { name: string } | null;
  categories: { name: string } | null;
  quote_routes: {
    id: string;
    token: string;
    shop_id: string;
    replied_at: string | null;
    declined: boolean;
    quoted_min_php: number | null;
    quoted_max_php: number | null;
    reply_message: string | null;
    rating: number | null;
    shops: { name: string; phone: string | null } | null;
  }[];
};

function carOf(r: Req) {
  return [r.vehicle_year, r.vehicle_make, r.vehicle_model].filter(Boolean).join(" ") || "Car not given";
}

function manila(iso: string) {
  return new Date(iso).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" });
}

async function Dashboard() {
  await requireAdmin();
  const db = supabaseAdmin();
  const site = siteUrl();
  const [{ data: reqData }, { data: shopData }, { data: claimData }, { data: interest }] = await Promise.all([
    db
      .from("quote_requests")
      .select(
        "id, status, created_at, vehicle_make, vehicle_model, vehicle_year, problem, driver_name, driver_phone, barangay_id, category_id, chosen_shop_id, barangays(name), categories(name), quote_routes(id, token, shop_id, replied_at, declined, quoted_min_php, quoted_max_php, reply_message, rating, shops(name, phone))",
      )
      .in("status", ["new", "routed", "answered"])
      .order("created_at", { ascending: false })
      .limit(50),
    db.from("shops").select("id, name, slug, status, plan, phone, barangay_id, shop_categories(category_id)").neq("status", "closed").order("name"),
    db.from("claims").select("shop_id, token, status"),
    db.from("featured_interest").select("shop_id, contact_phone, created_at, shops(name)").order("created_at", { ascending: false }),
  ]);
  const reqs = (reqData ?? []) as unknown as Req[];
  const shops = (shopData ?? []) as unknown as Shop[];
  const claims = claimData ?? [];

  function candidates(r: Req) {
    const pool = shops.filter(
      (s) =>
        (s.status === "verified" || s.status === "claimed") &&
        (r.category_id === null || s.shop_categories.some((c) => c.category_id === r.category_id)),
    );
    return rankShops(pool).sort((a, b) => {
      const score = (s: Shop) =>
        (s.id === r.chosen_shop_id ? -100 : 0) + (s.plan === "featured" ? -10 : 0) + (s.barangay_id === r.barangay_id ? -5 : 0);
      return score(a) - score(b);
    });
  }

  const newReqs = reqs.filter((r) => r.status === "new");
  const openReqs = reqs.filter((r) => r.status !== "new");

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap gap-3 text-sm">
        <span className={card}>New requests: <strong>{newReqs.length}</strong></span>
        <span className={card}>Waiting on shops or drivers: <strong>{openReqs.length}</strong></span>
        <span className={card}>Shops listed: <strong>{shops.length}</strong></span>
        <span className={card}>Claimed: <strong>{shops.filter((s) => s.status === "claimed").length}</strong></span>
        <span className={card}>Want Featured: <strong>{(interest ?? []).length}</strong></span>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">New quote requests</h2>
        {newReqs.length === 0 && <p className="text-zinc-500">None right now.</p>}
        {newReqs.map((r) => {
          const cands = candidates(r);
          return (
            <div key={r.id} className={`${card} space-y-3`}>
              <div className="flex flex-wrap justify-between gap-2 text-sm text-zinc-500">
                <span>{manila(r.created_at)}</span>
                <span>{[r.categories?.name ?? "Service not chosen", r.barangays?.name].filter(Boolean).join(" · ")}</span>
              </div>
              <div className="font-semibold">{carOf(r)}</div>
              <p className="text-zinc-700">{r.problem}</p>
              <form action={routeRequest} className="space-y-2">
                <input type="hidden" name="request_id" value={r.id} />
                <div className="text-sm font-medium">Send to (up to 3):</div>
                {cands.length === 0 && <p className="text-sm text-amber-700">No verified shops match yet.</p>}
                {cands.slice(0, 8).map((s, i) => (
                  <label key={s.id} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="shop_id" value={s.id} defaultChecked={i < 3} />
                    {s.name}
                    <span className="text-zinc-500">
                      {s.id === r.chosen_shop_id && "· driver's pick "}
                      {s.status === "claimed" ? "· claimed" : "· not claimed"}
                      {s.plan === "featured" && " · featured"}
                      {s.barangay_id === r.barangay_id && r.barangay_id && " · same barangay"}
                    </span>
                  </label>
                ))}
                <div className="flex gap-2">
                  <button className={btn} disabled={cands.length === 0}>Create reply links</button>
                </div>
              </form>
              <form action={closeRequest}>
                <input type="hidden" name="request_id" value={r.id} />
                <button className="text-sm text-zinc-500 underline">Close as spam or duplicate</button>
              </form>
            </div>
          );
        })}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Sent to shops</h2>
        <p className="text-sm text-zinc-600">
          Send each shop its message by SMS or Messenger. When shops reply, text the driver their link.
        </p>
        {openReqs.map((r) => {
          const replied = r.quote_routes.filter((q) => q.replied_at && !q.declined);
          const driverMsg = `Auto Pampanga: ${replied.length} ${replied.length === 1 ? "shop has" : "shops have"} replied to your request for your ${carOf(r)}. See their prices: ${site}/quote/${r.id}`;
          return (
            <div key={r.id} className={`${card} space-y-3`}>
              <div className="flex flex-wrap justify-between gap-2 text-sm text-zinc-500">
                <span>{manila(r.created_at)}</span>
                <Link href={`/quote/${r.id}`} className="underline">Driver&apos;s page</Link>
              </div>
              <div className="font-semibold">{carOf(r)}</div>
              <p className="text-zinc-700">{r.problem}</p>
              <ul className="space-y-3">
                {r.quote_routes.map((q) => {
                  const msg = `Magandang araw po! Auto Pampanga here. A driver near you is asking for a quote: ${carOf(r)}, "${r.problem}"${r.barangays ? `, ${r.barangays.name}` : ""}. Reply with your price here: ${site}/r/${q.token}`;
                  return (
                    <li key={q.id} className="rounded-lg bg-zinc-50 p-3 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong>{q.shops?.name}</strong>
                        <span className={q.replied_at ? "text-emerald-800" : "text-amber-700"}>
                          {q.declined ? "Declined" : q.replied_at ? `Replied ${peso(q.quoted_min_php, q.quoted_max_php)}` : "Waiting"}
                          {q.rating ? ` · rated ${q.rating}/5` : ""}
                        </span>
                      </div>
                      {q.reply_message && <p className="mt-1 text-zinc-700">{q.reply_message}</p>}
                      {!q.replied_at && (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {q.shops?.phone && <span className="text-zinc-500">{q.shops.phone}</span>}
                          <CopyButton text={msg} />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-zinc-500">
                  Driver: {r.driver_name ?? "no name"} · {r.driver_phone}
                </span>
                {replied.length > 0 && <CopyButton text={driverMsg} label="Copy text for driver" />}
              </div>
            </div>
          );
        })}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Shops and claim links</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-zinc-500">
              <tr>
                <th className="py-2 pr-4 font-medium">Shop</th>
                <th className="py-2 pr-4 font-medium">Status</th>
                <th className="py-2 font-medium">Claim</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {shops.map((s) => {
                const c = claims.find((x) => x.shop_id === s.id && x.status !== "expired");
                const msg = c
                  ? `Magandang araw po! Auto Pampanga here. We visited ${s.name} and listed it for free on our site for San Fernando drivers. Claim your listing to get quote requests from drivers near you: ${site}/claim/${c.token}`
                  : "";
                return (
                  <tr key={s.id}>
                    <td className="py-2 pr-4">
                      <Link href={`/shop/${s.slug}`} className="underline">{s.name}</Link>
                    </td>
                    <td className="py-2 pr-4">{s.status}{s.plan === "featured" ? ", featured" : ""}</td>
                    <td className="py-2">
                      {c?.status === "claimed" ? (
                        "Claimed"
                      ) : c ? (
                        <CopyButton text={msg} label="Copy claim message" />
                      ) : (
                        <form action={makeClaimLink}>
                          <input type="hidden" name="shop_id" value={s.id} />
                          <button className="underline">Make claim link</button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Want Featured</h2>
        {(interest ?? []).length === 0 && <p className="text-zinc-500">No one yet.</p>}
        <ul className="text-sm">
          {(interest ?? []).map((i, n) => (
            <li key={n}>
              {(i.shops as unknown as { name: string } | null)?.name} · {i.contact_phone} · {manila(i.created_at)}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin</h1>
        <Link href="/visit" className="text-sm underline">Field visit form</Link>
      </div>
      <Suspense fallback={<Loading />}>
        <Dashboard />
      </Suspense>
    </div>
  );
}
