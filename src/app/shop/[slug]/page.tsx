import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { peso, photoUrl, shopBySlug, shortDate } from "@/lib/data";
import { supabaseAdmin } from "@/lib/supabase";
import Loading from "@/components/Loading";
import { btn, btnGhost } from "@/lib/ui";

type Photo = { storage_path: string; kind: string; is_public: boolean };
type Price = { min_php: number | null; max_php: number | null; vehicle_note: string | null; services: { name: string } | null };

async function Shop({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const shop = await shopBySlug(slug);
  if (!shop || shop.status === "closed") notFound();

  const { data: reviews } = await supabaseAdmin()
    .from("quote_routes")
    .select("rating, review, sent_at")
    .eq("shop_id", shop.id)
    .not("rating", "is", null)
    .order("sent_at", { ascending: false })
    .limit(10);

  const photos = ((shop.photos ?? []) as Photo[]).filter((p) => p.is_public);
  const prices = (shop.shop_prices ?? []) as unknown as Price[];
  const cats = ((shop.shop_categories ?? []) as unknown as { categories: { name: string; slug: string } | null }[])
    .map((c) => c.categories)
    .filter(Boolean) as { name: string; slug: string }[];
  const barangay = (shop.barangays as unknown as { name: string } | null)?.name;
  const verified = shop.status === "verified" || shop.status === "claimed";
  const hours = (shop.hours as { note?: string } | null)?.note;
  const payments = (shop.payment_methods as string[] | null) ?? [];
  const specialties = (shop.specialties as string[] | null) ?? [];

  return (
    <article className="space-y-6">
      {photos.length > 0 ? (
        <div className="flex snap-x gap-2 overflow-x-auto">
          {photos.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={p.storage_path}
              src={photoUrl(p.storage_path)}
              alt={`${shop.name}, ${p.kind.replace("_", " ")}`}
              className="h-56 w-80 flex-none snap-start rounded-xl object-cover"
            />
          ))}
        </div>
      ) : (
        <div className="flex h-40 items-end rounded-xl bg-zinc-100 p-3 text-sm text-zinc-500">
          No photos yet
        </div>
      )}

      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">{shop.name}</h1>
        <p className="text-zinc-600">
          {[shop.address, barangay, "San Fernando"].filter(Boolean).join(", ")}
        </p>
        {cats.length > 0 && (
          <p className="text-sm text-zinc-500">{cats.map((c) => c.name).join(" · ")}</p>
        )}
      </div>

      <div
        className={`rounded-lg p-3 text-sm ${verified ? "bg-emerald-50 text-emerald-900" : "bg-zinc-100 text-zinc-700"}`}
      >
        {verified ? (
          <>
            <strong>Verified {shortDate(shop.last_verified_at)}.</strong> We visited this shop and
            took these photos.
            {shop.status === "claimed" && " The owner has claimed this listing."}
          </>
        ) : (
          <>
            <strong>Not visited yet.</strong> These details come from public sources and may be out
            of date.
          </>
        )}
      </div>

      {prices.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold">Price ranges</h2>
          <ul className="divide-y divide-zinc-200 border-y border-zinc-200">
            {prices.map((p, i) => (
              <li key={i} className="flex justify-between gap-4 py-2.5 text-sm">
                <span>
                  {p.services?.name}
                  {p.vehicle_note && <span className="text-zinc-500"> ({p.vehicle_note})</span>}
                </span>
                <strong>{peso(p.min_php, p.max_php)}</strong>
              </li>
            ))}
          </ul>
          <p className="text-xs text-zinc-500">
            Reported by the shop. The final price depends on your car.
          </p>
        </section>
      )}

      <section className="space-y-1.5 text-sm">
        <h2 className="text-base font-semibold">Good to know</h2>
        {specialties.length > 0 && (
          <div>
            <span className="text-zinc-500">Works on:</span> {specialties.join(", ")}
          </div>
        )}
        {hours && (
          <div>
            <span className="text-zinc-500">Open:</span> {hours}
          </div>
        )}
        {payments.length > 0 && (
          <div>
            <span className="text-zinc-500">Payment:</span>{" "}
            {payments.map((p) => (p === "gcash" ? "GCash" : p[0].toUpperCase() + p.slice(1))).join(", ")}
          </div>
        )}
      </section>

      {(reviews ?? []).length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold">From drivers who used this shop</h2>
          <ul className="space-y-2">
            {(reviews ?? []).map((r, i) => (
              <li key={i} className="rounded-lg border border-zinc-200 bg-white p-3 text-sm">
                <div className="font-semibold">{r.rating} out of 5</div>
                {r.review && <p className="mt-1 text-zinc-700">{r.review}</p>}
              </li>
            ))}
          </ul>
          <p className="text-xs text-zinc-500">Only drivers who asked for a quote through Auto Pampanga can review.</p>
        </section>
      )}

      <div className="sticky bottom-0 -mx-4 flex gap-2 border-t border-zinc-200 bg-white px-4 py-3">
        {shop.phone && (
          <a href={`tel:${shop.phone.replace(/\s/g, "")}`} className={`${btnGhost} flex-1`}>
            Call
          </a>
        )}
        <Link href={`/quote?shop=${shop.slug}`} className={`${btn} flex-[1.4]`}>
          Get a quote
        </Link>
      </div>
    </article>
  );
}

export default function Page(props: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<Loading />}>
      <Shop params={props.params} />
    </Suspense>
  );
}
