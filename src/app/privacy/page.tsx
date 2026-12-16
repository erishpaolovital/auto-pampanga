import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy notice" };

export default function Privacy() {
  return (
    <article className="prose max-w-2xl space-y-4 text-zinc-700">
      <h1 className="text-2xl font-semibold text-zinc-900">Privacy notice</h1>
      <p>
        Auto Pampanga follows the Data Privacy Act of 2012 (RA 10173). This notice explains what we
        collect and why.
      </p>
      <h2 className="text-lg font-semibold text-zinc-900">Drivers</h2>
      <p>
        When you ask for quotes, we collect your car details, the problem you describe, your
        barangay, your name if you give it, and your mobile number. We share them only with up to 3
        shops we pick for your request, so they can reply. We keep your request for up to 12 months,
        then delete your number.
      </p>
      <h2 className="text-lg font-semibold text-zinc-900">Shop owners</h2>
      <p>
        We list business details that are public or that you give us, and photos we take during our
        visit. When you claim a listing, we keep your name and number to send you quote requests.
        You can ask us to change or remove your listing at any time.
      </p>
      <h2 className="text-lg font-semibold text-zinc-900">Contact</h2>
      <p>[Contact email or Facebook page for privacy requests]</p>
    </article>
  );
}
