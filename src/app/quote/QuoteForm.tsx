"use client";

import { useActionState } from "react";
import { createQuote, type FormState } from "./actions";
import { BARANGAYS, CATEGORIES } from "@/lib/reference";
import { btn, input, label } from "@/lib/ui";

export default function QuoteForm({
  service,
  shop,
}: {
  service: string | null;
  shop: { slug: string; name: string } | null;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(createQuote, {});
  return (
    <form action={action} className="space-y-5">
      {shop && (
        <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
          Your request goes to <strong>{shop.name}</strong> first, plus up to 2 other verified
          shops near you.
        </p>
      )}
      <input type="hidden" name="shop" value={shop?.slug ?? ""} />

      <fieldset className="grid grid-cols-3 gap-3">
        <legend className="col-span-3 mb-1.5 text-sm font-medium text-zinc-700">Your car</legend>
        <input className={input} name="vehicle_make" placeholder="Toyota" aria-label="Make" />
        <input className={input} name="vehicle_model" placeholder="Vios" aria-label="Model" />
        <input className={input} name="vehicle_year" placeholder="2016" inputMode="numeric" aria-label="Year" />
      </fieldset>

      <label className={label}>
        What&apos;s wrong, or what do you need?
        <textarea
          name="problem"
          required
          rows={4}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2"
          placeholder="Aircon is not cold anymore, especially at noon."
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>
          Service
          <select name="service" defaultValue={service ?? ""} className={input}>
            <option value="">Not sure</option>
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Your barangay
          <select name="barangay" defaultValue="" className={input}>
            <option value="">Choose one</option>
            {BARANGAYS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>
          Your name (optional)
          <input name="name" className={input} autoComplete="given-name" />
        </label>
        <label className={label}>
          Mobile number
          <input name="phone" required className={input} inputMode="tel" autoComplete="tel" placeholder="0917 123 4567" />
        </label>
      </div>

      <label className="flex items-start gap-3 text-sm text-zinc-600">
        <input type="checkbox" name="consent" value="yes" required className="mt-1" />
        <span>
          I agree that Auto Pampanga shares my request and mobile number with up to 3 shops so they
          can reply, and keeps it only as long as needed. See the{" "}
          <a href="/privacy" className="underline">privacy notice</a>.
        </span>
      </label>

      {state.error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-800">{state.error}</p>}

      <button type="submit" disabled={pending} className={`${btn} w-full`}>
        {pending ? "Sending…" : "Send my request"}
      </button>
    </form>
  );
}
