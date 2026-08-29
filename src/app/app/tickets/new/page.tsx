import { IssueTicketForm } from "@/components/TicketForms";
import { requireUser } from "@/lib/auth";
import { readStore } from "@/lib/db";

export default async function NewTicketPage() {
  await requireUser(["officer", "admin"]);
  const store = readStore();
  const citizens = store.users
    .filter((item) => item.role === "citizen")
    .map((item) => ({ id: item.id, name: item.name, email: item.email }));
  const reports = store.reports.map((item) => ({ id: item.id, caseNumber: item.caseNumber }));

  return (
    <div className="max-w-xl">
      <p className="stamp text-xs text-gold">Officer action</p>
      <h1 className="serif mt-2 text-4xl text-navy">Issue a fine</h1>
      <div className="panel mt-8 p-6">
        <IssueTicketForm citizens={citizens} reports={reports} />
      </div>
    </div>
  );
}
