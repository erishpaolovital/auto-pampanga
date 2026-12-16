import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { peso, shopsInCategory } from "@/lib/data";
import Loading from "@/components/Loading";
import StatusBadge from "@/components/StatusBadge";
import { btn } from "@/lib/ui";

async function List({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await shopsInCategory(slug);
  if (!result) notFound();
  const { name, shops } = result;
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">{name} in San Fernando</h1>
        <p className="text-sm text-zinc-500">
          {shops.length} {shops.length === 1 ? "shop" : "shops"} · verified shops first
        </p>
      </div>
      {shops.length === 0 && (
        <p className="text-zinc-600">
          We haven&apos;t listed shops for this service yet. You can still ask for quotes and
          we&apos;ll find shops for you.
        </p>
      )}
      <ul className="grid gap-4 sm:grid-cols-2">
        {shops.map((s) => (
          <li key={s.id}>
            <Link
              href={`/shop/${s.slug}`}
              className="flex h-full flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-3 hover:border-zinc-400"
            >
              {s.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.cover} alt="" className="h-36 w-full rounded-lg object-cover" />
              ) : (
                <div className="flex h-36 items-end rounded-lg bg-zinc-100 p-2 text-xs text-zinc-500">
                  No photo yet
                </div>
              )}
              <div className="flex items-center gap-2">
                <span className="font-semibold">{s.name}</span>
                {s.plan === "featured" && (
                  <span className="ml-auto text-xs font-semibold text-amber-700">Featured</span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
                <StatusBadge status={s.status} lastVerified={s.last_verified_at} />
                {s.barangay && <span>{s.barangay}</span>}
              </div>
              {s.price && (
                <div className="text-sm text-zinc-600">
                  {s.price.service} {peso(s.price.min_php, s.price.max_php)}
                </div>
              )}
            </Link>
          </li>
        ))}
      </ul>
      <Link href={`/quote?service=${slug}`} className={btn}>
        Get quotes for {name.toLowerCase()}
      </Link>
    </div>
  );
}

export default function Page(props: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<Loading />}>
      <List params={props.params} />
    </Suspense>
  );
}
