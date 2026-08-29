import Link from "next/link";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { requireUser } from "@/lib/auth";
import { readStore } from "@/lib/db";
import { money, reportTypeLabel, when } from "@/lib/format";

export default async function DashboardPage() {
  const user = await requireUser();
  const store = readStore();
  const myReports = store.reports.filter((item) =>
    user.role === "citizen" ? item.reporterId === user.id : true,
  );
  const myTickets = store.tickets.filter((item) =>
    user.role === "citizen" ? item.citizenId === user.id : true,
  );
  const openReports = myReports.filter((item) => item.status !== "resolved" && item.status !== "dismissed");
  const due = myTickets.filter((item) => item.status === "unpaid" || item.status === "overdue");
  const unread = store.notifications.filter((item) => item.userId === user.id && !item.read);

  return (
    <div>
      <p className="stamp text-xs text-gold">
        {user.role === "citizen" ? "Citizen desk" : "Patrol desk"}
      </p>
      <h1 className="serif mt-2 text-4xl text-navy">Good day, {user.name.split(" ")[0]}.</h1>
      <p className="mt-2 text-muted">
        {user.verification === "verified"
          ? "Identity verified. Secure channels are open."
          : "Complete identity verification to unlock all command services."}
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Open incidents" value={openReports.length} hint="Awaiting command action" />
        <StatCard
          label="Outstanding fines"
          value={money(due.reduce((sum, item) => sum + item.amount, 0))}
          hint={`${due.length} ticket${due.length === 1 ? "" : "s"}`}
        />
        <StatCard label="Unread alerts" value={unread.length} />
        <StatCard label="Identity" value={user.verification.replace("_", " ")} hint={user.nationalId} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="panel p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-navy">Recent incidents</h2>
            <Link href="/app/reports" className="text-sm text-navy underline">
              View all
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {myReports.slice(0, 4).map((report) => (
              <li key={report.id} className="flex items-center justify-between py-3">
                <div>
                  <Link href={`/app/reports/${report.id}`} className="font-mono text-sm text-navy">
                    {report.caseNumber}
                  </Link>
                  <p className="text-sm text-muted">{reportTypeLabel(report.type)}</p>
                </div>
                <StatusBadge value={report.status} />
              </li>
            ))}
          </ul>
          {user.role === "citizen" ? (
            <Link href="/app/reports/new" className="mt-4 inline-flex bg-navy px-4 py-2 text-sm text-cream">
              File an incident
            </Link>
          ) : null}
        </section>

        <section className="panel p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-navy">Fines</h2>
            <Link href="/app/tickets" className="text-sm text-navy underline">
              Ledger
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {myTickets.slice(0, 4).map((ticket) => (
              <li key={ticket.id} className="flex items-center justify-between py-3">
                <div>
                  <Link href={`/app/tickets/${ticket.id}`} className="font-mono text-sm text-navy">
                    {ticket.ticketNumber}
                  </Link>
                  <p className="text-sm text-muted">{when(ticket.issuedAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{money(ticket.amount)}</p>
                  <StatusBadge value={ticket.status} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
