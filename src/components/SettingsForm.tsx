"use client";

import { useActionState } from "react";
import { resetDemoAction, updateSettingsAction, type ActionState } from "@/lib/actions";

export function SettingsForm({
  orgName,
  district,
  supportEmail,
  supportPhone,
  fineGraceDays,
  registrationOpen,
  messagingEnabled,
}: {
  orgName: string;
  district: string;
  supportEmail: string;
  supportPhone: string;
  fineGraceDays: number;
  registrationOpen: boolean;
  messagingEnabled: boolean;
}) {
  const [state, action, pending] = useActionState(updateSettingsAction, null as ActionState);

  return (
    <form action={action} className="grid gap-4">
      <label className="field">
        Organisation
        <input name="orgName" defaultValue={orgName} />
      </label>
      <label className="field">
        District
        <input name="district" defaultValue={district} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          Support email
          <input name="supportEmail" defaultValue={supportEmail} />
        </label>
        <label className="field">
          Support phone
          <input name="supportPhone" defaultValue={supportPhone} />
        </label>
      </div>
      <label className="field">
        Fine grace days
        <input name="fineGraceDays" type="number" min="1" defaultValue={fineGraceDays} />
      </label>
      <label className="flex items-center gap-2 text-sm normal-case tracking-normal text-ink">
        <input type="checkbox" name="registrationOpen" defaultChecked={registrationOpen} className="w-auto" />
        Citizen registration open
      </label>
      <label className="flex items-center gap-2 text-sm normal-case tracking-normal text-ink">
        <input type="checkbox" name="messagingEnabled" defaultChecked={messagingEnabled} className="w-auto" />
        Encrypted messaging enabled
      </label>
      {state?.error ? <p className="text-sm text-danger">{state.error}</p> : null}
      {state?.ok ? <p className="text-sm text-success">{state.ok}</p> : null}
      <button disabled={pending} className="bg-navy px-4 py-3 text-sm text-cream">
        Save configuration
      </button>
    </form>
  );
}

export function ResetDemoButton() {
  return (
    <form action={resetDemoAction}>
      <button className="border border-danger px-4 py-2 text-sm text-danger">Reset demo data</button>
    </form>
  );
}
