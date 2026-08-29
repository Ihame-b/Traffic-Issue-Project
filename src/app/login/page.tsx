import Link from "next/link";
import { LoginForm } from "@/components/AuthForms";
import { Logo } from "@/components/Logo";

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hero-grid hidden items-end p-10 lg:flex">
        <div>
          <p className="stamp text-xs text-gold">Restricted access</p>
          <h1 className="serif mt-3 max-w-md text-5xl text-cream">
            Sign in to the confidential traffic desk.
          </h1>
        </div>
      </div>
      <div className="flex flex-col justify-center bg-paper px-6 py-16">
        <div className="mx-auto w-full max-w-md">
          <Logo />
          <h2 className="mt-10 text-2xl font-semibold text-navy">Command sign-in</h2>
          <p className="mt-2 text-sm text-muted">
            Password plus one-time code. Demo password for seeded accounts is{" "}
            <span className="font-mono">Marconza1!</span>
          </p>
          <div className="mt-8">
            <LoginForm />
          </div>
          <p className="mt-6 text-sm text-muted">
            No account?{" "}
            <Link href="/register" className="text-navy underline">
              Register as a citizen
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
