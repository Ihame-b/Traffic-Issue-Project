import { StatusBadge } from "@/components/StatusBadge";
import { setVerificationAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { readStore } from "@/lib/db";
import { day } from "@/lib/format";

export default async function VerificationPage() {
  await requireUser(["admin", "moderator", "officer"]);
  const users = readStore().users.filter((item) => item.role === "citizen");

  return (
    <div>
      <p className="stamp text-xs text-gold">Identity desk</p>
      <h1 className="serif mt-2 text-4xl text-navy">Document verification</h1>
      <div className="mt-8 grid gap-4">
        {users.map((user) => (
          <article key={user.id} className="panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-navy">{user.name}</h2>
                <p className="text-sm text-muted">
                  {user.email} · ID {user.nationalId} · DL {user.licenseNumber || "—"}
                </p>
              </div>
              <StatusBadge value={user.verification} />
            </div>
            <ul className="mt-4 text-sm text-muted">
              {user.documents.map((doc) => (
                <li key={doc.id}>
                  {doc.kind.replace("_", " ")} · {doc.filename} · {day(doc.uploadedAt)}
                </li>
              ))}
              {user.documents.length === 0 ? <li>No files uploaded.</li> : null}
            </ul>
            <div className="mt-4 flex gap-2">
              <form action={setVerificationAction}>
                <input type="hidden" name="id" value={user.id} />
                <input type="hidden" name="verification" value="verified" />
                <button className="bg-navy px-3 py-2 text-xs text-cream">Verify</button>
              </form>
              <form action={setVerificationAction}>
                <input type="hidden" name="id" value={user.id} />
                <input type="hidden" name="verification" value="rejected" />
                <button className="border border-danger px-3 py-2 text-xs text-danger">Reject</button>
              </form>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
