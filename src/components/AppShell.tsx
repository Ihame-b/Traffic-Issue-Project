"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  FileWarning,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareLock,
  Receipt,
  ShieldCheck,
  UserRound,
  Users,
  ClipboardList,
  Settings,
  ScrollText,
  X,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { logoutAction } from "@/lib/actions";
import { initials, roleLabel } from "@/lib/format";
import type { Role } from "@/types";

type Item = { href: string; label: string; icon: typeof LayoutDashboard };

const citizenItems: Item[] = [
  { href: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/reports", label: "Incidents", icon: FileWarning },
  { href: "/app/tickets", label: "Fines", icon: Receipt },
  { href: "/app/messages", label: "Messages", icon: MessageSquareLock },
  { href: "/app/profile", label: "Identity", icon: UserRound },
];

const officerItems: Item[] = [
  { href: "/app/dashboard", label: "Command", icon: LayoutDashboard },
  { href: "/app/reports", label: "Incidents", icon: FileWarning },
  { href: "/app/tickets/new", label: "Issue fine", icon: Receipt },
  { href: "/app/tickets", label: "Fines", icon: ClipboardList },
  { href: "/app/messages", label: "Messages", icon: MessageSquareLock },
  { href: "/admin/verification", label: "Verification", icon: ShieldCheck },
];

const adminItems: Item[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/verification", label: "Verification", icon: ShieldCheck },
  { href: "/app/reports", label: "Incidents", icon: FileWarning },
  { href: "/app/tickets", label: "Fines", icon: Receipt },
  { href: "/app/messages", label: "Messages", icon: MessageSquareLock },
  { href: "/admin/audit", label: "Audit log", icon: ScrollText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function itemsFor(role: Role) {
  if (role === "admin") return adminItems;
  if (role === "moderator") return adminItems.filter((item) => item.href !== "/admin/settings");
  if (role === "officer") return officerItems;
  return citizenItems;
}

export function AppShell({
  children,
  name,
  role,
  unread,
}: {
  children: React.ReactNode;
  name: string;
  role: Role;
  unread: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = itemsFor(role);

  return (
    <div className="min-h-screen bg-cream">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-white/10 bg-navy text-cream transition-transform md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-full flex-col p-5">
          <div className="flex items-center justify-between">
            <Logo light />
            <button className="md:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
              <X size={18} />
            </button>
          </div>
          <p className="mt-8 stamp text-[10px] text-gold">Confidential channel</p>
          <nav className="mt-4 grid gap-1">
            {items.map((item) => {
              const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm ${active ? "bg-gold text-navy" : "text-cream/80 hover:bg-white/5"}`}
                >
                  <item.icon size={16} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto border-t border-white/10 pt-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center bg-gold text-sm font-bold text-navy">
                {initials(name)}
              </div>
              <div>
                <p className="text-sm font-medium">{name}</p>
                <p className="text-xs text-cream/60">{roleLabel(role)}</p>
              </div>
            </div>
            <form action={logoutAction}>
              <button className="mt-4 flex w-full items-center gap-2 px-3 py-2 text-sm text-cream/70 hover:text-gold">
                <LogOut size={16} /> Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="md:pl-72">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-paper/90 px-4 py-3 backdrop-blur">
          <button className="md:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu />
          </button>
          <p className="hidden text-sm text-muted md:block">
            Encrypted session · Marconza Central District
          </p>
          <Link href="/app/notifications" className="relative flex items-center gap-2 text-sm">
            <Bell size={18} />
            {unread > 0 ? (
              <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center bg-danger px-1 text-[10px] text-white">
                {unread}
              </span>
            ) : null}
            <span className="hidden sm:inline">Alerts</span>
          </Link>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      </div>
    </div>
  );
}
