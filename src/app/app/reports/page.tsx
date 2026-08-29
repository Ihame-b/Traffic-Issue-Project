import Link from "next/link";
import { StatusBadge } from "@/components/StatusBadge";
import { requireUser } from "@/lib/auth";
import { readStore } from "@/lib/db";
import { reportTypeLabel, when } from "@/lib/format";

export default async function ReportsPage() {
  const user = await requireUser();
  const store = readStore();
  const reports = store.reports.filter((item) =>
    user.role === "citizen" ? item.reporterId === user.id : true,
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="stamp text-xs text-gold">Incident dockets</p>
          <h1 className="serif mt-2 text-4xl text-navy">Traffic issues</h1>
        </div>
        {user.role === "citizen" ? (
          <Link href="/app/reports/new" className="bg-gold px-4 py-2 text-sm font-semibold text-navy">
            File report
          </Link>
        ) : null}
      </div>
      <div className="panel mt-8 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="stamp text-[10px] text-muted">
            <tr className="border-b border-line">
              <th className="px-4 py-3">Case</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Plate</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Filed</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((report) => (
              <tr key={report.id} className="border-b border-line/70">
                <td className="px-4 py-3 font-mono">
                  <Link href={`/app/reports/${report.id}`} className="text-navy underline">
                    {report.caseNumber}
                  </Link>
                </td>
                <td className="px-4 py-3">{reportTypeLabel(report.type)}</td>
                <td className="px-4 py-3">{report.location}</td>
                <td className="px-4 py-3 font-mono">{report.plateNumber}</td>
                <td className="px-4 py-3">
                  <StatusBadge value={report.status} />
                </td>
                <td className="px-4 py-3 text-muted">{when(report.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
