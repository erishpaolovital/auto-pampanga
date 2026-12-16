import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { peso } from "@/lib/data";
import Loading from "@/components/Loading";
import { btn, card, input } from "@/lib/ui";
import { rateShop } from "./actions";

export const metadata: Metadata = { title: "Your quote request", robots: { index: false } };

type Route = {
  id: string;
  replied_at: string | null;
  declined: boolean;
  quoted_min_php: number | null;
  quoted_max_php: number | null;
  reply_message: string | null;
  rating: number | null;
  shops: { name: string; slug: string; phone: string | null } | null;
};

async function Status({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data: req } = await supabaseAdmin()
    .from("quote_requests")
    .select(
      "id, vehicle_make, vehicle_model, vehicle_year, problem, status, created_at, barangays(name), categories(name), quote_routes(id, replied_at, declined, quoted_min_php, quoted_max_php, reply_message, rating, shops(name, slug, phone))",
    )
    .eq("id", id)
    .maybeSingle();
  if (!req) notFound();

  const car = [req.vehicle_year, req.vehicle_make, req.vehicle_model].filter(Boolean).join(" ");
  const routes = (req.quote_routes ?? []) as unknown as Route[];
  const replied = routes.filter((r) => r.replied_at && !r.declined);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      {sp.new && (
        <div className="rounded-xl bg-emerald-50 p-4 text-emerald-900">
          <div className="text-lg font-semibold">Request sent</div>
          <p className="mt-1 text-sm">
            We&apos;re matching you with up to 3 verified shops now. Save this page: replies show up
            here, and we&apos;ll text you too.
          </p>
        </div>
      )}

      <div className={card}>
        <div className="text-sm text-zinc-500">Your request</div>
        <div className="mt-1 font-semibold">{car || "Your car"}</div>
        <p className="mt-1 text-zinc-700">{req.problem}</p>
        <p className="mt-2 text-sm text-zinc-500">
          {[(req.categories as unknown as { name: string } | null)?.name, (req.barangays as unknown as { name: string } | null)?.name]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="font-semibold">Replies from shops</h2>
        {routes.length === 0 && (
          <p className="text-sm text-zinc-600">We&apos;re choosing the shops for your request. Check back soon.</p>
        )}
        {routes.map((r) => (
          <div key={r.id} className={`${card} space-y-2`}>
            <div className="flex items-center justify-between gap-2">
              <Link href={`/shop/${r.shops?.slug}`} className="font-semibold underline-offset-2 hover:underline">
                {r.shops?.name}
              </Link>
              <span
                className={`text-xs font-semibold ${r.declined ? "text-zinc-500" : r.replied_at ? "text-emerald-800" : "text-amber-700"}`}
              >
                {r.declined ? "Can't take it" : r.replied_at ? "Replied" : "Waiting"}
              </span>
            </div>
            {r.replied_at && !r.declined && (
              <>
                {(r.quoted_min_php || r.quoted_max_php) && (
                  <div className="text-lg font-semibold">{peso(r.quoted_min_php, r.quoted_max_php)}</div>
                )}
                {r.reply_message && <p className="text-sm text-zinc-700">{r.reply_message}</p>}
                {r.shops?.phone && (
                  <a href={`tel:${r.shops.phone.replace(/\s/g, "")}`} className="text-sm font-semibold text-emerald-800 underline">
                    Call {r.shops.phone}
                  </a>
                )}
              </>
            )}
          </div>
        ))}
      </section>

      {replied.length > 0 && !replied.some((r) => r.rating) && (
        <section className={`${card} space-y-3`}>
          <h2 className="font-semibold">Done with the job?</h2>
          <p className="text-sm text-zinc-600">Tell other drivers how it went. Your rating appears on the shop&apos;s page.</p>
          <form action={rateShop} className="space-y-3">
            <input type="hidden" name="request_id" value={req.id} />
            <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-700">
              Which shop did the job?
              <select name="route_id" className={input} required>
                {replied.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.shops?.name}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="flex gap-4 text-sm">
              <legend className="mb-1.5 font-medium text-zinc-700">Rating</legend>
              {[5, 4, 3, 2, 1].map((n) => (
                <label key={n} className="flex items-center gap-1">
                  <input type="radio" name="rating" value={n} required /> {n}
                </label>
              ))}
            </fieldset>
            <textarea name="review" rows={3} placeholder="Price was as quoted, finished on time…" className="w-full rounded-md border border-zinc-300 px-3 py-2" />
            <button className={btn}>Submit rating</button>
          </form>
        </section>
      )}
      {replied.some((r) => r.rating) && (
        <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Thanks for rating. It helps other drivers in San Fernando.</p>
      )}
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  return (
    <Suspense fallback={<Loading />}>
      <Status params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}
