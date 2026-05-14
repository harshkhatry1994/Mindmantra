import { Link } from "@tanstack/react-router";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-2 ${className}`}>
      <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-2xl gradient-primary shadow-glow">
        <span className="absolute inset-0.5 rounded-[14px] bg-background/20 backdrop-blur" />
        <span className="relative h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_12px_2px_rgba(255,255,255,0.8)]" />
      </span>
      <span className="font-display text-xl font-semibold tracking-tight">
        Mind<span className="gradient-text">Mitra</span>
      </span>
    </Link>
  );
}
