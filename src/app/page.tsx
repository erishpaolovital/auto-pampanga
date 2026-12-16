import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { categoriesWithCounts } from "@/lib/data";
import Loading from "@/components/Loading";
import { btn } from "@/lib/ui";

async function Categories() {
  await connection();
  const cats = await categoriesWithCounts();
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {cats.map((c) => (
        <li key={c.slug}>
          <Link
            href={`/services/${c.slug}`}
            className="flex min-h-14 items-center justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3 hover:border-zinc-400"
          >
            <span className="font-medium">{c.name}</span>
            <span className="text-sm text-zinc-500">
              {c.count === 0 ? "Coming soon" : `${c.count} ${c.count === 1 ? "shop" : "shops"}`}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h1 className="text-3xl font-semibold leading-tight">
          Find a car shop you can trust in San Fernando
        </h1>
        <p className="max-w-2xl text-zinc-600">
          Every verified shop on Auto Pampanga was visited in person. See real photos, what they
          work on, and price ranges before you go.
        </p>
        <Link href="/quote" className={btn}>
          Get quotes from up to 3 shops
        </Link>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Browse by service</h2>
        <Suspense fallback={<Loading />}>
          <Categories />
        </Suspense>
      </section>

      <section className="rounded-xl bg-zinc-100 p-5 text-sm text-zinc-700">
        <strong>Beta.</strong> Auto Pampanga is in beta in San Fernando. We are still visiting
        shops, so the list grows every week.
      </section>
    </div>
  );
}
