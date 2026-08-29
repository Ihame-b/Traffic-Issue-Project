import { DocumentForm, ProfileForm } from "@/components/WorkspaceForms";
import { StatusBadge } from "@/components/StatusBadge";
import { requireUser } from "@/lib/auth";
import { day } from "@/lib/format";

export default async function ProfilePage() {
  const user = await requireUser();

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <p className="stamp text-xs text-gold">Identity file</p>
        <h1 className="serif mt-2 text-4xl text-navy">{user.name}</h1>
        <div className="mt-4 flex gap-2">
          <StatusBadge value={user.verification} />
          <StatusBadge value={user.status} />
        </div>
        <dl className="panel mt-8 grid gap-4 p-6">
          <div>
            <dt className="stamp text-[10px] text-muted">Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt className="stamp text-[10px] text-muted">National ID</dt>
            <dd className="font-mono">{user.nationalId}</dd>
          </div>
          <div>
            <dt className="stamp text-[10px] text-muted">MFA</dt>
            <dd>{user.mfaEnabled ? "Enabled" : "Optional"}</dd>
          </div>
        </dl>
        <div className="panel mt-6 p-6">
          <h2 className="font-semibold text-navy">Profile</h2>
          <div className="mt-4">
            <ProfileForm name={user.name} phone={user.phone} licenseNumber={user.licenseNumber} />
          </div>
        </div>
      </div>
      <div>
        <div className="panel p-6">
          <h2 className="font-semibold text-navy">Document verification</h2>
          <p className="mt-2 text-sm text-muted">
            Upload identity records for the command verification panel.
          </p>
          <div className="mt-4">
            <DocumentForm />
          </div>
        </div>
        <ul className="panel mt-6 divide-y divide-line">
          {user.documents.map((doc) => (
            <li key={doc.id} className="px-5 py-3 text-sm">
              <p className="font-medium text-navy">{doc.filename}</p>
              <p className="text-muted">
                {doc.kind.replace("_", " ")} · {day(doc.uploadedAt)}
              </p>
            </li>
          ))}
          {user.documents.length === 0 ? (
            <li className="px-5 py-6 text-sm text-muted">No documents on file yet.</li>
          ) : null}
        </ul>
      </div>
    </div>
  );
}
