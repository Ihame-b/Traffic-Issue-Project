import type { ReportStatus, TicketStatus, VerificationStatus, AccountStatus } from "@/types";

const tones: Record<string, string> = {
  submitted: "bg-amber-50 text-amber-800 border-amber-200",
  under_review: "bg-sky-50 text-sky-800 border-sky-200",
  assigned: "bg-indigo-50 text-indigo-800 border-indigo-200",
  resolved: "bg-emerald-50 text-emerald-800 border-emerald-200",
  dismissed: "bg-zinc-100 text-zinc-600 border-zinc-200",
  unpaid: "bg-amber-50 text-amber-800 border-amber-200",
  paid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  overdue: "bg-red-50 text-red-800 border-red-200",
  waived: "bg-zinc-100 text-zinc-600 border-zinc-200",
  unverified: "bg-zinc-100 text-zinc-600 border-zinc-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  verified: "bg-emerald-50 text-emerald-800 border-emerald-200",
  rejected: "bg-red-50 text-red-800 border-red-200",
  active: "bg-emerald-50 text-emerald-800 border-emerald-200",
  suspended: "bg-red-50 text-red-800 border-red-200",
};

export function StatusBadge({
  value,
}: {
  value: ReportStatus | TicketStatus | VerificationStatus | AccountStatus | string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${tones[value] ?? "bg-cream text-navy border-line"}`}
    >
      {value.replaceAll("_", " ")}
    </span>
  );
}
