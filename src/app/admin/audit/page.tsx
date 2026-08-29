import { requireUser } from "@/lib/auth";
import { readStore } from "@/lib/db";
import { when } from "@/lib/format";

export default async function AuditPage() {
  await requireUser(["admin", "moderator"]);
  const store = readStore();

  return (
    <div>
      <p className="stamp text-xs text-gold">Traceability</p>
      <h1 className="serif mt-2 text-4xl text-navy">Audit log</h1>
      <ol className="panel mt-8 divide-y divide-line">
        {store.auditLogs.map((log) => {
          const actor = store.users.find((item) => item.id === log.actorId);
          return (
            <li key={log.id} className="p-5">
              <p className="font-mono text-xs text-gold">{log.action}</p>
              <p className="mt-1 text-navy">{log.detail}</p>
              <p className="mt-2 text-xs text-muted">
                {actor?.name ?? log.actorId} · {log.target} · {when(log.createdAt)}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
