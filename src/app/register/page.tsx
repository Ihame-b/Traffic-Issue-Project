import Link from "next/link";
import { RegisterForm } from "@/components/AuthForms";
import { Logo } from "@/components/Logo";

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-paper px-6 py-12">
      <div className="mx-auto max-w-xl">
        <Logo />
        <h1 className="serif mt-10 text-4xl text-navy">Citizen registration</h1>
        <p className="mt-3 text-muted">
          Create a profile, confirm OTP, then upload identity documents for command verification.
        </p>
        <div className="panel mt-8 p-6">
          <RegisterForm />
        </div>
        <p className="mt-6 text-sm text-muted">
          Already verified?{" "}
          <Link href="/login" className="text-navy underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
