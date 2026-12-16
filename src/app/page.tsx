import { CATEGORIES } from "@/lib/reference";

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h1 className="text-3xl font-semibold leading-tight">
          Find a car shop you can trust in San Fernando
        </h1>
        <p className="max-w-2xl text-zinc-600">
          Every verified shop on Auto Pampanga was visited in person. See real photos, what they
          work on, and price ranges before you go.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Browse by service</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {CATEGORIES.map((c) => (
            <li
              key={c.slug}
              className="rounded-lg border border-zinc-200 px-4 py-3 text-zinc-800"
            >
              {c.name}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-lg bg-zinc-50 p-5">
        <h2 className="text-lg font-semibold">Get quotes from up to 3 shops</h2>
        <p className="mt-1 text-zinc-600">
          Tell us your car and the problem, and verified shops near you will reply. Coming in
          early 2027.
        </p>
      </section>
    </div>
  );
}
