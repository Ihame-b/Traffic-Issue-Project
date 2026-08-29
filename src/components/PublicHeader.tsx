import Link from "next/link";
import { Logo } from "@/components/Logo";

export function PublicHeader({ signedIn }: { signedIn?: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-navy/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Logo light />
        <nav className="hidden items-center gap-6 text-sm text-cream/80 md:flex">
          <a href="#system">System</a>
          <a href="#roles">Roles</a>
          <a href="#security">Security</a>
        </nav>
        <div className="flex items-center gap-3">
          {signedIn ? (
            <Link
              href="/app/dashboard"
              className="bg-gold px-4 py-2 text-sm font-semibold text-navy"
            >
              Open command
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm text-cream/90">
                Sign in
              </Link>
              <Link
                href="/register"
                className="bg-gold px-4 py-2 text-sm font-semibold text-navy"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
