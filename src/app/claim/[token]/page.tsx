import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { shortDate } from "@/lib/data";
import Loading from "@/components/Loading";
import { btn, card, input, label } from "@/lib/ui";
import { claimShop, wantFeatured } from "./actions";

export const metadata: Metadata = { title: "Claim your listing", robots: { index: false } };

async function Claim({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ featured?: string; error?: string }>;
}) {
  const { token } = await params;
  const sp = await searchParams;
  const db = supabaseAdmin();
  const { data: claim } = await db
    .from("claims")
    .select("status, shop_id, shops(name, slug, address, last_verified_at, status, plan, hours, barangays(name))")
    .eq("token", token)
    .maybeSingle();
  if (!claim || claim.status === "expired") notFound();
  const shop = claim.shops as unknown as {
    name: string;
    slug: string;
    address: string | null;
    last_verified_at: string | null;
    status: string;
    plan: string;
    hours: { note?: string } | null;
    barangays: { name: string } | null;
  };
  const { data: interest } = await db.from("featured_interest").select("id").eq("shop_id", claim.shop_id).maybeSingle();

  if (claim.status !== "claimed") {
    return (
      <div className="mx-auto max-w-xl space-y-6">
        <h1 className="text-2xl font-semibold">Is this your shop?</h1>
        <div className={`${card} space-y-1`}>
          <div className="text-lg font-semibold">{shop.name}</div>
          <div className="text-zinc-600">
            {[shop.address, shop.barangays?.name, "San Fernando"].filter(Boolean).join(", ")}
          </div>
          {shop.hours?.note && <div className="text-zinc-600">{shop.hours.note}</div>}
          {shop.last_verified_at && (
            <div className="text-sm font-semibold text-emerald-800">Visited {shortDate(shop.last_verified_at)}</div>
          )}
        </div>
        <p className="text-sm text-zinc-600">
          Claiming is free. You&apos;ll get quote requests from drivers, and you can ask us to update
          your details and photos any time.
        </p>
        <form action={claimShop} className="space-y-4">
          <input type="hidden" name="token" value={token} />
          <label className={label}>
            Your name
            <input name="contact_name" required className={input} />
          </label>
          <label className={label}>
            Mobile number for quote requests
            <input name="contact_phone" required inputMode="tel" className={input} placeholder="0918 123 4567" />
          </label>
          <fieldset className="space-y-1.5 text-sm">
            <legend className="mb-1.5 font-medium text-zinc-700">How should we send you requests?</legend>
            {[["sms", "Text message"], ["messenger", "Facebook Messenger"], ["viber", "Viber"]].map(([v, t]) => (
              <label key={v} className="flex items-center gap-2">
                <input type="radio" name="lead_channel" value={v} defaultChecked={v === "sms"} /> {t}
              </label>
            ))}
          </fieldset>
          {sp.error && <p className="text-sm text-red-700">Please fill in your name and number.</p>}
          <button className={`${btn} w-full`}>Yes, this is my shop</button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="rounded-lg bg-emerald-50 p-3 font-semibold text-emerald-900">
        {shop.name} is claimed. You&apos;ll get quote requests from drivers near you.
      </div>
      <h1 className="text-2xl font-semibold">Get more customers</h1>
      <div className={`${card} space-y-1`}>
        <div className="flex justify-between font-semibold">
          <span>Free</span>
          <span>₱0</span>
        </div>
        <p className="text-sm text-zinc-600">
          Your listing, photos from our visit, and quote requests when you&apos;re among the closest
          matches.
        </p>
        <p className="text-xs text-zinc-500">Your current plan</p>
      </div>
      <div className="space-y-3 rounded-xl border-2 border-emerald-800 bg-white p-4">
        <div className="flex items-baseline justify-between">
          <span className="font-semibold">Featured</span>
          <span className="text-lg font-semibold">
            ₱499 <span className="text-sm font-normal text-zinc-500">/ month</span>
          </span>
        </div>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Top of your service pages</li>
          <li>First in line for quote requests</li>
          <li>Up to 20 photos and a booking button</li>
          <li>Monthly report: views, calls, requests</li>
        </ul>
        {sp.featured || interest ? (
          <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-900">
            You&apos;re on the list. We&apos;ll message you when Featured opens, with GCash payment.
          </p>
        ) : (
          <form action={wantFeatured}>
            <input type="hidden" name="token" value={token} />
            <button className={`${btn} w-full`}>I want Featured</button>
            <p className="mt-2 text-xs text-zinc-500">
              Featured opens soon. Tap to join the list; you won&apos;t be charged now.
            </p>
          </form>
        )}
      </div>
      <a href={`/shop/${shop.slug}`} className="block text-sm font-semibold text-emerald-800 underline">
        See your listing
      </a>
    </div>
  );
}

export default function Page(props: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ featured?: string; error?: string }>;
}) {
  return (
    <Suspense fallback={<Loading />}>
      <Claim params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}
