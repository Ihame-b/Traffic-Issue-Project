import { MessageForm, NewConversationForm } from "@/components/WorkspaceForms";
import { requireUser } from "@/lib/auth";
import { readStore } from "@/lib/db";
import { when } from "@/lib/format";
import Link from "next/link";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const user = await requireUser();
  const { c } = await searchParams;
  const store = readStore();
  const conversations = store.conversations.filter((item) => item.participantIds.includes(user.id));
  const activeId = typeof c === "string" ? c : conversations[0]?.id;
  const active = conversations.find((item) => item.id === activeId);
  const thread = store.messages.filter((item) => item.conversationId === active?.id);
  const people = store.users
    .filter((item) => item.id !== user.id && item.verification === "verified" && item.status === "active")
    .map((item) => ({ id: item.id, name: item.name, role: item.role }));

  return (
    <div>
      <p className="stamp text-xs text-gold">Encrypted channels</p>
      <h1 className="serif mt-2 text-4xl text-navy">Messages</h1>
      <p className="mt-2 text-muted">Only verified users can open a controlled conversation.</p>

      {user.verification === "verified" ? (
        <div className="panel mt-6 p-4">
          <NewConversationForm people={people} />
        </div>
      ) : (
        <p className="mt-6 border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Identity verification is required before messaging command.
        </p>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-[260px_1fr]">
        <aside className="panel divide-y divide-line">
          {conversations.map((conversation) => (
            <Link
              key={conversation.id}
              href={`/app/messages?c=${conversation.id}`}
              className={`block p-4 text-sm ${conversation.id === activeId ? "bg-cream" : ""}`}
            >
              <p className="font-medium text-navy">{conversation.title}</p>
              <p className="text-xs text-muted">{conversation.caseNumber ?? "Direct channel"}</p>
            </Link>
          ))}
        </aside>
        <section className="panel flex min-h-[420px] flex-col p-5">
          {active ? (
            <>
              <h2 className="font-semibold text-navy">{active.title}</h2>
              <ul className="mt-4 flex-1 space-y-3 overflow-auto">
                {thread.map((message) => {
                  const sender = store.users.find((item) => item.id === message.senderId);
                  const mine = message.senderId === user.id;
                  return (
                    <li key={message.id} className={`max-w-[80%] ${mine ? "ml-auto text-right" : ""}`}>
                      <p className={`px-3 py-2 text-sm ${mine ? "bg-navy text-cream" : "bg-cream"}`}>
                        {message.body}
                      </p>
                      <p className="mt-1 text-[11px] text-muted">
                        {sender?.name} · {when(message.createdAt)}
                      </p>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4">
                <MessageForm conversationId={active.id} />
              </div>
            </>
          ) : (
            <p className="text-sm text-muted">No channels yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
