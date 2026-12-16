import Link from "next/link";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-baseline gap-1.5 font-extrabold tracking-tight ${className}`} aria-label="EXPAND inicio">
      <span className="text-2xl">
        EXP<span className="text-marca">A</span>ND
      </span>
      <span className="hidden text-xs font-medium text-stone-500 sm:inline">tarjetas digitales</span>
    </Link>
  );
}
