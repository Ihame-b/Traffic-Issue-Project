"use client";

import { useActionState } from "react";
import { issueTicketAction, payTicketAction, type ActionState } from "@/lib/actions";

export function IssueTicketForm({
  citizens,
  reports,
}: {
  citizens: { id: string; name: string; email: string }[];
  reports: { id: string; caseNumber: string }[];
}) {
  const [state, action, pending] = useActionState(issueTicketAction, null as ActionState);

  return (
    <form action={action} className="grid gap-4">
      <label className="field">
        Citizen
        <select name="citizenId" required>
          <option value="">Select a verified motorist</option>
          {citizens.map((citizen) => (
            <option key={citizen.id} value={citizen.id}>
              {citizen.name} · {citizen.email}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Linked docket (optional)
        <select name="reportId" defaultValue="">
          <option value="">None</option>
          {reports.map((report) => (
            <option key={report.id} value={report.id}>
              {report.caseNumber}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Violation
        <input name="violation" required />
      </label>
      <label className="field">
        Location
        <input name="location" required />
      </label>
      <label className="field">
        Amount (USD)
        <input name="amount" type="number" min="1" step="0.01" required />
      </label>
      {state?.error ? <p className="text-sm text-danger">{state.error}</p> : null}
      <button disabled={pending} className="bg-gold px-4 py-3 text-sm font-semibold text-navy">
        {pending ? "Issuing…" : "Issue fine"}
      </button>
    </form>
  );
}

export function PayForm({ ticketId }: { ticketId: string }) {
  const [state, action, pending] = useActionState(payTicketAction, null as ActionState);

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="id" value={ticketId} />
      <label className="field">
        Payment rail
        <select name="method" defaultValue="ecocash">
          <option value="ecocash">EcoCash</option>
          <option value="onemoney">OneMoney</option>
          <option value="bank">Bank transfer</option>
          <option value="card">Card</option>
        </select>
      </label>
      {state?.error ? <p className="text-sm text-danger">{state.error}</p> : null}
      {state?.ok ? <p className="text-sm text-success">{state.ok}</p> : null}
      <button disabled={pending} className="bg-navy px-4 py-3 text-sm font-semibold text-cream">
        {pending ? "Processing…" : "Pay securely"}
      </button>
    </form>
  );
}
