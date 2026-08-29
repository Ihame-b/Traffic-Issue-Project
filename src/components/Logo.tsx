import Link from "next/link";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3">
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <path
          d="M18 2.5 32 8.2v9.4c0 8.3-5.9 14.6-14 16.9C9.9 32.2 4 25.9 4 17.6V8.2L18 2.5Z"
          fill={light ? "#C9A227" : "#0C2340"}
        />
        <path
          d="M18 7.2 27 11v6.3c0 5.4-3.8 9.5-9 11.1-5.2-1.6-9-5.7-9-11.1V11l9-3.8Z"
          fill={light ? "#071525" : "#F4F0E6"}
        />
        <path d="M18 11.5v13.2" stroke={light ? "#C9A227" : "#0C2340"} strokeWidth="1.6" />
        <path d="M12.5 16.4h11" stroke={light ? "#C9A227" : "#0C2340"} strokeWidth="1.6" />
      </svg>
      <span className="leading-tight">
        <span className={`block stamp text-[10px] ${light ? "text-gold" : "text-gold"}`}>
          Marconza District
        </span>
        <span className={`serif text-lg ${light ? "text-cream" : "text-navy"}`}>
          Traffic Command
        </span>
      </span>
    </Link>
  );
}
