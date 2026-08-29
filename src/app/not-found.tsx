import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-paper px-6 text-center">
      <div>
        <p className="stamp text-xs text-gold">404</p>
        <h1 className="serif mt-3 text-4xl text-navy">Record not found</h1>
        <p className="mt-3 text-muted">This docket is missing or outside your access.</p>
        <Link href="/" className="mt-6 inline-block bg-navy px-4 py-2 text-sm text-cream">
          Return to command
        </Link>
      </div>
    </div>
  );
}
