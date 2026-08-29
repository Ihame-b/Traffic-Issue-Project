import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/StatusBadge";
import { requireUser } from "@/lib/auth";
import { readStore } from "@/lib/db";
import { reportStatusLabel, reportTypeLabel, when } from "@/lib/format";
import { updateReportStatusAction } from "@/lib/actions";

export default async function ReportDetailPage({ params }: PageProps<"/app/reports/[id]">) {
  const { id } = await params;
  const user = await requireUser();
  const store = readStore();
  const report = store.reports.find((item) => item.id === id);
  if (!report) notFound();
  if (user.role === "citizen" && report.reporterId !== user.id) notFound();

  const reporter = store.users.find((item) => item.id === report.reporterId);
  const officer = store.users.find((item) => item.id === report.assignedOfficerId);
  const canTriage = user.role === "officer" || user.role === "admin";

  return (
    <div className="max-w-3xl">
      <p className="stamp text-xs text-gold">Docket</p>
      <h1 className="serif mt-2 text-4xl text-navy">{report.caseNumber}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <StatusBadge value={report.status} />
        <span className="text-sm text-muted">{reportTypeLabel(report.type)}</span>
      </div>

      <dl className="panel mt-8 grid gap-4 p-6 sm:grid-cols-2">
        <div>
          <dt className="stamp text-[10px] text-muted">Location</dt>
          <dd className="mt-1">{report.location}</dd>
        </div>
        <div>
          <dt className="stamp text-[10px] text-muted">Plate</dt>
          <dd className="mt-1 font-mono">{report.plateNumber}</dd>
        </div>
        <div>
          <dt className="stamp text-[10px] text-muted">Reporter</dt>
          <dd className="mt-1">{reporter?.name ?? "Unknown"}</dd>
        </div>
        <div>
          <dt className="stamp text-[10px] text-muted">Assigned officer</dt>
          <dd className="mt-1">{officer?.name ?? "Unassigned"}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="stamp text-[10px] text-muted">Narrative</dt>
          <dd className="mt-1 leading-7">{report.description}</dd>
        </div>
        <div>
          <dt className="stamp text-[10px] text-muted">Filed</dt>
          <dd className="mt-1">{when(report.createdAt)}</dd>
        </div>
        <div>
          <dt className="stamp text-[10px] text-muted">Updated</dt>
          <dd className="mt-1">{when(report.updatedAt)}</dd>
        </div>
      </dl>

      {canTriage ? (
        <form action={updateReportStatusAction} className="panel mt-6 flex flex-wrap items-end gap-3 p-5">
          <input type="hidden" name="id" value={report.id} />
          <label className="field min-w-48 flex-1">
            Update status
            <select name="status" defaultValue={report.status}>
              {(["under_review", "assigned", "resolved", "dismissed"] as const).map((status) => (
                <option key={status} value={status}>
                  {reportStatusLabel(status)}
                </option>
              ))}
            </select>
          </label>
          <button className="bg-navy px-4 py-3 text-sm text-cream">Save docket</button>
          <Link href="/app/tickets/new" className="px-4 py-3 text-sm text-navy underline">
            Issue linked fine
          </Link>
        </form>
      ) : null}
    </div>
  );
}
