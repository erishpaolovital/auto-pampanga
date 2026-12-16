import type { Metadata } from "next";
import VisitForm from "./VisitForm";

export const metadata: Metadata = {
  title: "Field visit",
  robots: { index: false, follow: false },
};

export default function VisitPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Field visit</h1>
      <p className="text-zinc-600">
        Fill this in at each shop. Photos are shrunk on your phone before upload, so it works on
        mobile data.
      </p>
      <VisitForm />
    </div>
  );
}
