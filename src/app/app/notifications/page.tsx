import Link from "next/link";
import { markNotificationsReadAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { readStore } from "@/lib/db";
import { when } from "@/lib/format";

export default async function NotificationsPage() {
  const user = await requireUser();
  const notes = readStore().notifications.filter((item) => item.userId === user.id);

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="stamp text-xs text-gold">Alerts</p>
          <h1 className="serif mt-2 text-4xl text-navy">Notifications</h1>
        </div>
        <form action={markNotificationsReadAction}>
          <button className="text-sm text-navy underline">Mark all read</button>
        </form>
      </div>
      <ul className="panel mt-8 divide-y divide-line">
        {notes.map((note) => (
          <li key={note.id} className={`p-5 ${note.read ? "opacity-70" : ""}`}>
            <Link href={note.href} className="block">
              <p className="font-medium text-navy">{note.title}</p>
              <p className="mt-1 text-sm text-muted">{note.body}</p>
              <p className="mt-2 text-xs text-muted">{when(note.createdAt)}</p>
            </Link>
          </li>
        ))}
        {notes.length === 0 ? <li className="p-6 text-sm text-muted">No alerts.</li> : null}
      </ul>
    </div>
  );
}
