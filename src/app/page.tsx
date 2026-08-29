import Link from "next/link";
import { Fingerprint, Lock, MessageSquareLock, ShieldCheck, Smartphone, Wallet } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { getSessionUser } from "@/lib/auth";
import { readStore } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getSessionUser();
  const store = readStore();

  return (
    <div className="min-h-screen bg-navy text-cream">
      <PublicHeader signedIn={Boolean(user)} />
      <section className="hero-grid">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <p className="stamp text-xs text-gold">Confidential · Web + Mobile ready</p>
            <h1 className="serif mt-4 max-w-3xl text-5xl leading-tight text-cream md:text-6xl">
              District traffic command for verified citizens and officers.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-cream/75">
              Report incidents, verify identity, settle fines, and message command over an
              encrypted channel built for Marconza Communities Organization.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="bg-gold px-6 py-3 font-semibold text-navy">
                File as a citizen
              </Link>
              <Link href="/login" className="border border-gold/40 px-6 py-3 text-gold">
                Officer / admin sign-in
              </Link>
            </div>
          </div>
          <div className="border border-gold/25 bg-navy-2/80 p-6 backdrop-blur">
            <p className="stamp text-[10px] text-gold">Live district snapshot</p>
            <dl className="mt-4 grid grid-cols-2 gap-6">
              <div>
                <dt className="text-sm text-cream/60">Open cases</dt>
                <dd className="serif text-4xl">
                  {store.reports.filter((r) => r.status !== "resolved" && r.status !== "dismissed").length}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-cream/60">Fines outstanding</dt>
                <dd className="serif text-4xl">
                  {store.tickets.filter((t) => t.status === "unpaid" || t.status === "overdue").length}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-cream/60">Verified users</dt>
                <dd className="serif text-4xl">
                  {store.users.filter((u) => u.verification === "verified").length}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-cream/60">Audit events</dt>
                <dd className="serif text-4xl">{store.auditLogs.length}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section id="system" className="bg-paper text-ink">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <p className="stamp text-xs text-gold">User-side capabilities</p>
          <h2 className="serif mt-3 text-4xl text-navy">A secure desk for every traffic issue.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: "Identity & OTP",
                body: "Email or mobile registration, OTP confirmation, and MFA on every sign-in.",
              },
              {
                icon: FileIcon,
                title: "Incident docket",
                body: "File accidents, reckless driving, hazards, and illegal parking with plate and location.",
              },
              {
                icon: Wallet,
                title: "Fine payments",
                body: "EcoCash, OneMoney, bank, or card settlement against issued command tickets.",
              },
              {
                icon: MessageSquareLock,
                title: "Encrypted messages",
                body: "Controlled channels between verified citizens, officers, and the compliance desk.",
              },
              {
                icon: Fingerprint,
                title: "Document verification",
                body: "Upload national ID, licence, and vehicle papers for command review.",
              },
              {
                icon: Smartphone,
                title: "Mobile-ready",
                body: "Responsive web now; the same APIs are ready for Android and iOS clients.",
              },
            ].map((item) => (
              <article key={item.title} className="panel p-6">
                <item.icon className="text-gold" size={22} />
                <h3 className="mt-4 text-lg font-semibold text-navy">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="roles" className="bg-cream text-ink">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <p className="stamp text-xs text-gold">Role-based access</p>
          <h2 className="serif mt-3 text-4xl text-navy">Command, patrol, citizen, compliance.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {[
              ["Citizen", "Register, verify identity, report incidents, pay fines, and message assigned officers."],
              ["Traffic officer", "Triage dockets, assign cases, issue fines, and review identity packs."],
              ["Administrator", "User control, analytics, verification queue, system configuration, and audit."],
              ["Ihame Trust LTD", "Watch communication channels and enforce community standards."],
            ].map(([title, body]) => (
              <article key={title} className="border border-line bg-white p-6">
                <h3 className="text-xl font-semibold text-navy">{title}</h3>
                <p className="mt-2 text-muted">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="security" className="bg-navy-2">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <p className="stamp text-xs text-gold">Security & compliance</p>
          <h2 className="serif mt-3 text-4xl">Built to hold confidential traffic records.</h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {[
              "HttpOnly signed sessions and OTP / MFA on login",
              "Role-based access for citizen, officer, Ihame Trust LTD, admin",
              "Audit log of registrations, case updates, payments, and reviews",
              "Encryption-in-transit ready (TLS) and hashed credentials at rest",
            ].map((item) => (
              <li key={item} className="flex gap-3 border border-white/10 p-4 text-cream/85">
                <Lock size={16} className="mt-1 shrink-0 text-gold" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="border-t border-white/10 px-5 py-8 text-sm text-cream/55">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <p>Marconza Communities Organization · Traffic Command</p>
          <p>Confidential prototype · AfriBlocks architecture mapped to traffic operations</p>
        </div>
      </footer>
    </div>
  );
}

function FileIcon(props: { className?: string; size?: number }) {
  return (
    <svg
      width={props.size ?? 22}
      height={props.size ?? 22}
      viewBox="0 0 24 24"
      fill="none"
      className={props.className}
    >
      <path
        d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M14 3v5h5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
