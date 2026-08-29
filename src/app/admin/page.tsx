import Link from "next/link";
import { StatCard } from "@/components/StatCard";
import { requireUser } from "@/lib/auth";
import { readStore } from "@/lib/db";
import { money, when } from "@/lib/format";

export default async function AdminOverviewPage() {
  const user = await requireUser(["admin", "moderator"]);
  const store = readStore();
  const openCases = store.reports.filter((item) => item.status !== "resolved" && item.status !== "dismissed");
  const outstanding = store.tickets.filter((item) => item.status === "unpaid" || item.status === "overdue");
  const pendingId = store.users.filter((item) => item.verification === "pending");
  const collected = store.tickets.filter((item) => item.status === "paid").reduce((sum, item) => sum + item.amount, 0);
  const byType = store.reports.reduce<Record<string, number>>((acc, report) => {
    acc[report.type] = (acc[report.type] ?? 0) + 1;
    return acc;
  }, {});
  const max = Math.max(...Object.values(byType), 1);

  return (
    <div>
      <p className="stamp text-xs text-gold">District command</p>
      <h1 className="serif mt-2 text-4xl text-navy">Operations overview</h1>
      <p className="mt-2 text-muted">
        {user.name} · {store.settings.district}
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Open incidents" value={openCases.length} />
        <StatCard label="Outstanding fines" value={money(outstanding.reduce((s, t) => s + t.amount, 0))} />
        <StatCard label="Identity queue" value={pendingId.length} />
        <StatCard label="Fines collected" value={money(collected)} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="panel p-6">
          <h2 className="font-semibold text-navy">Incident mix</h2>
          <ul className="mt-5 space-y-3">
            {Object.entries(byType).map(([type, count]) => (
              <li key={type}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="capitalize">{type.replaceAll("_", " ")}</span>
                  <span className="font-mono">{count}</span>
                </div>
                <div className="h-2 bg-cream">
                  <div className="h-2 bg-gold" style={{ width: `${(count / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section className="panel p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-navy">Latest audit</h2>
            <Link href="/admin/audit" className="text-sm underline">
              Full log
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-line text-sm">
            {store.auditLogs.slice(0, 6).map((log) => (
              <li key={log.id} className="py-3">
                <p className="font-medium text-navy">{log.action.replaceAll("_", " ")}</p>
                <p className="text-muted">{log.detail}</p>
                <p className="mt-1 text-xs text-muted">{when(log.createdAt)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
