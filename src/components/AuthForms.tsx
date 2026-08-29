"use client";

import { useActionState, useState } from "react";
import { loginAction, registerAction, verifyOtpAction, type ActionState } from "@/lib/actions";
import { DEMO_ACCOUNTS, DEMO_OTP } from "@/lib/seed";

export function LoginForm() {
  const [loginState, login, loginPending] = useActionState(loginAction, null as ActionState);
  const [otpState, verify, otpPending] = useActionState(verifyOtpAction, null as ActionState);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const challengeId = loginState?.challengeId;

  if (challengeId) {
    return (
      <form action={verify} className="grid gap-4">
        <input type="hidden" name="challengeId" value={challengeId} />
        <p className="text-sm text-muted">
          A one-time code was issued to your verified email and mobile. Demo code:{" "}
          <span className="font-mono text-navy">{DEMO_OTP}</span>
        </p>
        <label className="field">
          Verification code
          <input name="code" inputMode="numeric" autoComplete="one-time-code" required />
        </label>
        {otpState?.error ? <p className="text-sm text-danger">{otpState.error}</p> : null}
        <button
          disabled={otpPending}
          className="bg-navy px-4 py-3 text-sm font-semibold text-cream disabled:opacity-60"
        >
          {otpPending ? "Verifying…" : "Confirm identity"}
        </button>
      </form>
    );
  }

  return (
    <form action={login} className="grid gap-4">
      <label className="field">
        Email or command ID
        <input name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label className="field">
        Password
        <input
          name="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>
      {loginState?.error ? <p className="text-sm text-danger">{loginState.error}</p> : null}
      <button
        disabled={loginPending}
        className="bg-navy px-4 py-3 text-sm font-semibold text-cream disabled:opacity-60"
      >
        {loginPending ? "Checking…" : "Continue to OTP"}
      </button>
      <div className="grid gap-2 pt-2">
        <p className="stamp text-[10px] text-muted">Demo accounts</p>
        {DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.email}
            type="button"
            onClick={() => {
              setEmail(account.email);
              setPassword(account.password);
            }}
            className="flex items-center justify-between border border-line px-3 py-2 text-left text-sm hover:border-gold"
          >
            <span>{account.role}</span>
            <span className="font-mono text-xs text-muted">{account.email}</span>
          </button>
        ))}
      </div>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, null as ActionState);
  const [otpState, verify, otpPending] = useActionState(verifyOtpAction, null as ActionState);

  if (state?.challengeId) {
    return (
      <form action={verify} className="grid gap-4">
        <input type="hidden" name="challengeId" value={state.challengeId} />
        <p className="text-sm text-muted">
          Confirm your email and mobile with the demo OTP <span className="font-mono text-navy">{DEMO_OTP}</span>.
        </p>
        <label className="field">
          Verification code
          <input name="code" required />
        </label>
        {otpState?.error ? <p className="text-sm text-danger">{otpState.error}</p> : null}
        <button disabled={otpPending} className="bg-navy px-4 py-3 text-sm font-semibold text-cream">
          {otpPending ? "Confirming…" : "Activate account"}
        </button>
      </form>
    );
  }

  return (
    <form action={action} className="grid gap-4">
      <label className="field">
        Full legal name
        <input name="name" required />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          Email
          <input name="email" type="email" required />
        </label>
        <label className="field">
          Mobile number
          <input name="phone" required />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          National ID
          <input name="nationalId" required />
        </label>
        <label className="field">
          Driver&apos;s license
          <input name="licenseNumber" />
        </label>
      </div>
      <label className="field">
        Password
        <input name="password" type="password" minLength={8} required />
      </label>
      {state?.error ? <p className="text-sm text-danger">{state.error}</p> : null}
      <button disabled={pending} className="bg-gold px-4 py-3 text-sm font-semibold text-navy">
        {pending ? "Submitting…" : "Create verified profile"}
      </button>
    </form>
  );
}
