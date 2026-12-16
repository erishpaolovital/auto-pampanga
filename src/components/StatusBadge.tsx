import { chip } from "@/lib/ui";
import { shortDate } from "@/lib/data";

export default function StatusBadge({
  status,
  lastVerified,
}: {
  status: string;
  lastVerified: string | null;
}) {
  if (status === "claimed")
    return <span className={chip}>Verified {shortDate(lastVerified)} · Claimed</span>;
  if (status === "verified") return <span className={chip}>Verified {shortDate(lastVerified)}</span>;
  return (
    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-600">
      Not visited yet
    </span>
  );
}
