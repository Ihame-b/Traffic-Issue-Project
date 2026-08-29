"use client";

import { useActionState } from "react";
import { createReportAction, type ActionState } from "@/lib/actions";

const types = [
  ["accident", "Traffic accident"],
  ["reckless_driving", "Reckless driving"],
  ["signal_violation", "Signal / lights violation"],
  ["illegal_parking", "Illegal parking"],
  ["dui", "Suspected DUI"],
  ["road_hazard", "Road hazard"],
  ["unlicensed_vehicle", "Unlicensed vehicle"],
];

export function ReportForm() {
  const [state, action, pending] = useActionState(createReportAction, null as ActionState);

  return (
    <form action={action} className="grid gap-4">
      <label className="field">
        Incident type
        <select name="type" defaultValue="accident">
          {types.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Location
        <input name="location" placeholder="Intersection, highway km, landmark" required />
      </label>
      <label className="field">
        Vehicle plate
        <input name="plateNumber" placeholder="AEB 4421" />
      </label>
      <label className="field">
        Description
        <textarea name="description" rows={6} required />
      </label>
      {state?.error ? <p className="text-sm text-danger">{state.error}</p> : null}
      <button disabled={pending} className="bg-navy px-4 py-3 text-sm font-semibold text-cream">
        {pending ? "Filing…" : "Submit confidential report"}
      </button>
    </form>
  );
}
