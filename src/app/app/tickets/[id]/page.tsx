import { notFound } from "next/navigation";
import { PayForm } from "@/components/TicketForms";
import { StatusBadge } from "@/components/StatusBadge";
import { requireUser } from "@/lib/auth";
import { readStore } from "@/lib/db";
import { money, when } from "@/lib/format";

export default async function TicketDetailPage({ params }: PageProps<"/app/tickets/[id]">) {
  const { id } = await params;
  const user = await requireUser();
  const store = readStore();
  const ticket = store.tickets.find((item) => item.id === id);
  if (!ticket) notFound();
  if (user.role === "citizen" && ticket.citizenId !== user.id) notFound();

  const citizen = store.users.find((item) => item.id === ticket.citizenId);
  const officer = store.users.find((item) => item.id === ticket.officerId);
  const canPay =
    (user.id === ticket.citizenId || user.role === "admin") &&
    ticket.status !== "paid" &&
    ticket.status !== "waived";

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div>
        <p className="stamp text-xs text-gold">Fine notice</p>
        <h1 className="serif mt-2 text-4xl text-navy">{ticket.ticketNumber}</h1>
        <div className="mt-4">
          <StatusBadge value={ticket.status} />
        </div>
        <dl className="panel mt-8 grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <dt className="stamp text-[10px] text-muted">Violation</dt>
            <dd className="mt-1">{ticket.violation}</dd>
          </div>
          <div>
            <dt className="stamp text-[10px] text-muted">Amount</dt>
            <dd className="serif mt-1 text-3xl">{money(ticket.amount)}</dd>
          </div>
          <div>
            <dt className="stamp text-[10px] text-muted">Due</dt>
            <dd className="mt-1">{when(ticket.dueAt)}</dd>
          </div>
          <div>
            <dt className="stamp text-[10px] text-muted">Motorist</dt>
            <dd className="mt-1">{citizen?.name}</dd>
          </div>
          <div>
            <dt className="stamp text-[10px] text-muted">Issuing officer</dt>
            <dd className="mt-1">{officer?.name}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="stamp text-[10px] text-muted">Location</dt>
            <dd className="mt-1">{ticket.location}</dd>
          </div>
          {ticket.paymentRef ? (
            <div className="sm:col-span-2">
              <dt className="stamp text-[10px] text-muted">Payment reference</dt>
              <dd className="mt-1 font-mono">{ticket.paymentRef}</dd>
            </div>
          ) : null}
        </dl>
      </div>
      {canPay ? (
        <aside className="panel h-fit p-6">
          <h2 className="font-semibold text-navy">Settle this fine</h2>
          <p className="mt-2 text-sm text-muted">
            Demo rails only. No live Mobile Money or bank charge is made.
          </p>
          <div className="mt-5">
            <PayForm ticketId={ticket.id} />
          </div>
        </aside>
      ) : null}
    </div>
  );
}
