import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { peso } from "@/lib/data";
import Loading from "@/components/Loading";
import { btn, btnGhost, card, input, label } from "@/lib/ui";
import { replyToRequest } from "./actions";

export const metadata: Metadata = { title: "Quote request", robots: { index: false } };

async function Reply({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { data: route } = await supabaseAdmin()
    .from("quote_routes")
    .select(
      "id, replied_at, declined, quoted_min_php, quoted_max_php, reply_message, shops(name, status), quote_requests(vehicle_make, vehicle_model, vehicle_year, problem, created_at, barangays(name))",
    )
    .eq("token", token)
    .maybeSingle();
  if (!route) notFound();
  const shop = route.shops as unknown as { name: string; status: string };
  const req = route.quote_requests as unknown as {
    vehicle_make: string | null;
    vehicle_model: string | null;
    vehicle_year: number | null;
    problem: string;
    barangays: { name: string } | null;
  };
  const car = [req.vehicle_year, req.vehicle_make, req.vehicle_model].filter(Boolean).join(" ");

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-1">
        <p className="text-sm text-zinc-500">For {shop.name}</p>
        <h1 className="text-2xl font-semibold">New quote request</h1>
      </div>
      <div className={`${card} space-y-1.5`}>
        <div><span className="text-zinc-500">Car:</span> {car || "Not given"}</div>
        <div><span className="text-zinc-500">Problem:</span> {req.problem}</div>
        {req.barangays && <div><span className="text-zinc-500">Area:</span> {req.barangays.name}, San Fernando</div>}
        <p className="pt-1 text-xs text-zinc-500">Sent to you and up to 2 other verified shops.</p>
      </div>

      {route.replied_at ? (
        <div className="rounded-xl bg-emerald-50 p-4 text-emerald-900">
          {route.declined ? (
            <p>Thanks for letting us know. We&apos;ll send you the next one.</p>
          ) : (
            <>
              <div className="font-semibold">Salamat! Your reply was sent to the driver.</div>
              <p className="mt-1 text-sm">
                {peso(route.quoted_min_php, route.quoted_max_php)} {route.reply_message ? `· ${route.reply_message}` : ""}
              </p>
              <p className="mt-2 text-sm">The driver can now see your reply and call you.</p>
            </>
          )}
        </div>
      ) : (
        <form action={replyToRequest} className="space-y-4">
          <input type="hidden" name="token" value={token} />
          <div className="grid grid-cols-2 gap-3">
            <label className={label}>
              Price from (₱)
              <input name="min" inputMode="numeric" className={input} placeholder="1,800" />
            </label>
            <label className={label}>
              Price to (₱)
              <input name="max" inputMode="numeric" className={input} placeholder="2,500" />
            </label>
          </div>
          <label className={label}>
            Message to the driver
            <textarea name="message" rows={3} className="w-full rounded-md border border-zinc-300 px-3 py-2" placeholder="Can do tomorrow at 9 AM. Free check first." />
          </label>
          <button className={`${btn} w-full`}>Send my reply</button>
          <button name="decline" value="yes" className={`${btnGhost} w-full`}>
            We can&apos;t take this job
          </button>
        </form>
      )}

      {shop.status !== "claimed" && (
        <p className="text-sm text-zinc-600">
          This shop&apos;s listing isn&apos;t claimed yet. Ask us for your free claim link to edit
          your details and photos.
        </p>
      )}
    </div>
  );
}

export default function Page(props: { params: Promise<{ token: string }> }) {
  return (
    <Suspense fallback={<Loading />}>
      <Reply params={props.params} />
    </Suspense>
  );
}
