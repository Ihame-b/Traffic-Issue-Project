import Link from "next/link";
import { StatusBadge } from "@/components/StatusBadge";
import { requireUser } from "@/lib/auth";
import { readStore } from "@/lib/db";
import { money, when } from "@/lib/format";

export default async function TicketsPage() {
  const user = await requireUser();
  const store = readStore();
  const tickets = store.tickets.filter((item) =>
    user.role === "citizen" ? item.citizenId === user.id : true,
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="stamp text-xs text-gold">Fine ledger</p>
          <h1 className="serif mt-2 text-4xl text-navy">Traffic fines</h1>
        </div>
        {user.role === "officer" || user.role === "admin" ? (
          <Link href="/app/tickets/new" className="bg-gold px-4 py-2 text-sm font-semibold text-navy">
            Issue fine
          </Link>
        ) : null}
      </div>
      <div className="panel mt-8 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="stamp text-[10px] text-muted">
            <tr className="border-b border-line">
              <th className="px-4 py-3">Ticket</th>
              <th className="px-4 py-3">Violation</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Issued</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id} className="border-b border-line/70">
                <td className="px-4 py-3 font-mono">
                  <Link href={`/app/tickets/${ticket.id}`} className="text-navy underline">
                    {ticket.ticketNumber}
                  </Link>
                </td>
                <td className="px-4 py-3">{ticket.violation}</td>
                <td className="px-4 py-3">{money(ticket.amount)}</td>
                <td className="px-4 py-3">
                  <StatusBadge value={ticket.status} />
                </td>
                <td className="px-4 py-3 text-muted">{when(ticket.issuedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
