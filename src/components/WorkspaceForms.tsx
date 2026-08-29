"use client";

import { useActionState } from "react";
import {
  sendMessageAction,
  startConversationAction,
  submitVerificationAction,
  updateProfileAction,
  type ActionState,
} from "@/lib/actions";

export function MessageForm({ conversationId }: { conversationId: string }) {
  const [state, action, pending] = useActionState(sendMessageAction, null as ActionState);
  return (
    <form action={action} className="flex gap-2">
      <input type="hidden" name="conversationId" value={conversationId} />
      <input name="body" placeholder="Write an encrypted message" className="flex-1" required />
      <button disabled={pending} className="bg-navy px-4 py-2 text-sm text-cream">
        {pending ? "Sending" : "Send"}
      </button>
      {state?.error ? <span className="sr-only">{state.error}</span> : null}
    </form>
  );
}

export function NewConversationForm({
  people,
}: {
  people: { id: string; name: string; role: string }[];
}) {
  const [state, action, pending] = useActionState(startConversationAction, null as ActionState);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
      <select name="otherId" required>
        <option value="">Verified recipient</option>
        {people.map((person) => (
          <option key={person.id} value={person.id}>
            {person.name} ({person.role})
          </option>
        ))}
      </select>
      <input name="title" placeholder="Channel title" />
      <button disabled={pending} className="bg-navy px-4 py-2 text-sm text-cream">
        Open
      </button>
      {state?.error ? <p className="text-sm text-danger sm:col-span-3">{state.error}</p> : null}
    </form>
  );
}

export function ProfileForm({
  name,
  phone,
  licenseNumber,
}: {
  name: string;
  phone: string;
  licenseNumber: string;
}) {
  const [state, action, pending] = useActionState(updateProfileAction, null as ActionState);
  return (
    <form action={action} className="grid gap-4">
      <label className="field">
        Full name
        <input name="name" defaultValue={name} required />
      </label>
      <label className="field">
        Mobile
        <input name="phone" defaultValue={phone} required />
      </label>
      <label className="field">
        Driver&apos;s license
        <input name="licenseNumber" defaultValue={licenseNumber} />
      </label>
      {state?.error ? <p className="text-sm text-danger">{state.error}</p> : null}
      {state?.ok ? <p className="text-sm text-success">{state.ok}</p> : null}
      <button disabled={pending} className="bg-navy px-4 py-2 text-sm text-cream">
        Save profile
      </button>
    </form>
  );
}

export function DocumentForm() {
  const [state, action, pending] = useActionState(submitVerificationAction, null as ActionState);
  return (
    <form action={action} className="grid gap-4">
      <label className="field">
        Document type
        <select name="kind" defaultValue="drivers_license">
          <option value="national_id">National ID</option>
          <option value="drivers_license">Driver&apos;s license</option>
          <option value="vehicle_reg">Vehicle registration</option>
        </select>
      </label>
      <label className="field">
        File name
        <input name="filename" placeholder="license-front.jpg" />
      </label>
      {state?.error ? <p className="text-sm text-danger">{state.error}</p> : null}
      {state?.ok ? <p className="text-sm text-success">{state.ok}</p> : null}
      <button disabled={pending} className="bg-gold px-4 py-2 text-sm font-semibold text-navy">
        Queue for review
      </button>
    </form>
  );
}
