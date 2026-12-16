import type { Metadata } from "next";
import { Suspense } from "react";
import { supabaseAdmin } from "@/lib/supabase";
import Loading from "@/components/Loading";
import QuoteForm from "./QuoteForm";

export const metadata: Metadata = { title: "Get quotes" };

async function Form({ searchParams }: { searchParams: Promise<{ service?: string; shop?: string }> }) {
  const sp = await searchParams;
  let shop: { slug: string; name: string } | null = null;
  let service = sp.service ?? null;
  if (sp.shop) {
    const { data } = await supabaseAdmin()
      .from("shops")
      .select("slug, name, shop_categories(categories(slug))")
      .eq("slug", sp.shop)
      .maybeSingle();
    if (data) {
      shop = { slug: data.slug, name: data.name };
      const first = (data.shop_categories as unknown as { categories: { slug: string } | null }[])[0];
      service = service ?? first?.categories?.slug ?? null;
    }
  }
  return <QuoteForm service={service} shop={shop} />;
}

export default function Page(props: { searchParams: Promise<{ service?: string; shop?: string }> }) {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Get quotes</h1>
        <p className="text-zinc-600">
          We send your request to up to 3 verified shops near you. You&apos;ll see their replies
          on the next page, and we&apos;ll text you when they reply.
        </p>
      </div>
      <Suspense fallback={<Loading />}>
        <Form searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
