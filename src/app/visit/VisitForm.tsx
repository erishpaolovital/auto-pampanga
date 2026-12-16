"use client";

import { useRef, useState, useTransition } from "react";
import { saveVisit, type VisitResult } from "./actions";
import { BARANGAYS, CATEGORIES, PAYMENT_METHODS, PRICE_SERVICES } from "@/lib/reference";

const PHOTO_FIELDS = [
  { name: "photos_storefront", label: "Storefront" },
  { name: "photos_work_area", label: "Work area" },
  { name: "photos_signage", label: "Signage and price board" },
  { name: "photos_other", label: "Other" },
];

// Shrink phone photos to at most 1600 px on the long side, as JPEG, before upload.
async function resize(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.8));
}

const input = "w-full rounded-md border border-zinc-300 px-3 py-2";
const label = "block text-sm font-medium text-zinc-700";

export default function VisitForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<VisitResult | null>(null);
  const [locating, setLocating] = useState(false);

  function getLocation() {
    if (!navigator.geolocation || !formRef.current) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const f = formRef.current!;
        (f.elements.namedItem("lat") as HTMLInputElement).value = String(pos.coords.latitude);
        (f.elements.namedItem("lng") as HTMLInputElement).value = String(pos.coords.longitude);
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = new FormData(e.currentTarget);
    startTransition(async () => {
      const fd = new FormData();
      for (const [key, value] of raw.entries()) {
        if (value instanceof File) {
          if (value.size > 0) fd.append(key, await resize(value), "photo.jpg");
        } else {
          fd.append(key, value);
        }
      }
      const res = await saveVisit(fd);
      setResult(res);
      if (res.ok) {
        const keep = ["passcode", "visited_by"].map((k) => [k, raw.get(k)] as const);
        formRef.current?.reset();
        for (const [k, v] of keep) {
          (formRef.current?.elements.namedItem(k) as HTMLInputElement).value = String(v ?? "");
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-6">
      {result && (
        <p
          className={`rounded-md p-3 text-sm ${result.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}
        >
          {result.ok ? "Saved. Ready for the next shop." : result.error}
        </p>
      )}

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="visited_by">Your name</label>
          <input className={input} id="visited_by" name="visited_by" required />
        </div>
        <div>
          <label className={label} htmlFor="passcode">Passcode</label>
          <input className={input} id="passcode" name="passcode" type="password" required />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Shop</legend>
        <div>
          <label className={label} htmlFor="name">Shop name, as on the signage</label>
          <input className={input} id="name" name="name" required />
        </div>
        <div>
          <label className={label} htmlFor="address">Street address</label>
          <input className={input} id="address" name="address" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="barangay">Barangay</label>
            <select className={input} id="barangay" name="barangay" defaultValue="">
              <option value="">Choose one</option>
              {BARANGAYS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <span className={label}>Location</span>
            <button
              type="button"
              onClick={getLocation}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-left"
            >
              {locating ? "Getting location…" : "Use my current location"}
            </button>
            <input type="hidden" name="lat" />
            <input type="hidden" name="lng" />
          </div>
        </div>
        <div>
          <span className={label}>Was the shop open and operating?</span>
          <label className="mr-4"><input type="radio" name="shop_open" value="yes" defaultChecked /> Yes</label>
          <label><input type="radio" name="shop_open" value="no" /> No, closed for good</label>
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-lg font-semibold">What they do</legend>
        {CATEGORIES.map((c) => (
          <label key={c.slug} className="block">
            <input type="checkbox" name="categories" value={c.slug} /> {c.name}
          </label>
        ))}
        <div className="pt-2">
          <label className={label} htmlFor="specialties">
            Brands or engines they specialize in, separated by commas
          </label>
          <input className={input} id="specialties" name="specialties" placeholder="Toyota, Mitsubishi, diesel" />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Contact and hours</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="phone">Phone or Viber</label>
            <input className={input} id="phone" name="phone" type="tel" />
          </div>
          <div>
            <label className={label} htmlFor="facebook_url">Facebook page link</label>
            <input className={input} id="facebook_url" name="facebook_url" type="url" />
          </div>
        </div>
        <div>
          <label className={label} htmlFor="hours">Days and hours open</label>
          <input className={input} id="hours" name="hours" placeholder="Mon to Sat, 8 AM to 5 PM" />
        </div>
        <div>
          <span className={label}>Payment methods</span>
          {PAYMENT_METHODS.map((p) => (
            <label key={p} className="mr-4 capitalize">
              <input type="checkbox" name="payment_methods" value={p} /> {p === "gcash" ? "GCash" : p}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-lg font-semibold">Prices they quoted (₱)</legend>
        {[0, 1, 2].map((i) => (
          <div key={i} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <select className={`${input} col-span-2 sm:col-span-1`} name={`price_service_${i}`} defaultValue="">
              <option value="">Service</option>
              {PRICE_SERVICES.map((s) => (
                <option key={s.slug} value={s.slug}>{s.name}</option>
              ))}
            </select>
            <input className={input} name={`price_min_${i}`} inputMode="numeric" placeholder="From" />
            <input className={input} name={`price_max_${i}`} inputMode="numeric" placeholder="To" />
            <input className={`${input} col-span-2 sm:col-span-1`} name={`price_note_${i}`} placeholder="For which car" />
          </div>
        ))}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-lg font-semibold">Photos</legend>
        {PHOTO_FIELDS.map((p) => (
          <div key={p.name}>
            <label className={label} htmlFor={p.name}>{p.label}</label>
            <input id={p.name} name={p.name} type="file" accept="image/*" capture="environment" multiple />
          </div>
        ))}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Visit notes</legend>
        <div>
          <span className={label}>Who did you talk to?</span>
          {["owner", "staff", "none"].map((s) => (
            <label key={s} className="mr-4 capitalize">
              <input type="radio" name="spoke_to" value={s} /> {s === "none" ? "No one" : s}
            </label>
          ))}
        </div>
        <div>
          <span className={label}>Claim card given?</span>
          <label className="mr-4"><input type="radio" name="claim_card_given" value="yes" /> Yes</label>
          <label><input type="radio" name="claim_card_given" value="no" defaultChecked /> No</label>
        </div>
        <div>
          <label className={label} htmlFor="notes">Notes</label>
          <textarea className={input} id="notes" name="notes" rows={4} />
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-zinc-900 px-4 py-3 font-medium text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save visit"}
      </button>
    </form>
  );
}
