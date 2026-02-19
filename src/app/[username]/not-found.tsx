import Link from "next/link";

export default function PortfolioNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <div className="tech-grid absolute inset-0 opacity-30" />

      <div className="relative z-10">
        <p className="font-mono text-8xl font-bold text-neon-blue text-glow-blue">
          404
        </p>
        <h1 className="mt-4 text-2xl font-bold text-foreground">
          Portfolio Not Found
        </h1>
        <p className="mt-2 text-muted">
          This developer hasn&apos;t created their portfolio yet.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-6 py-2.5 font-mono text-sm text-neon-blue transition-all hover:border-neon-blue/60 hover:shadow-glow-blue"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
