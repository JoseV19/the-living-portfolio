import Link from "next/link";
import { Check } from "lucide-react";

const freeTierFeatures = [
  "Up to 3 repos",
  "AI-powered analysis",
  "Setup guide generation",
  "Architecture maps",
  "1 team member",
];

const teamTierFeatures = [
  "Unlimited repos",
  "Unlimited AI re-analysis",
  "Team management & roles",
  "Repo assignment per member",
  "Onboarding progress tracking",
  "Priority analysis queue",
  "Slack integration (coming soon)",
  "SSO & audit logs (coming soon)",
];

export default function PricingSection() {
  return (
    <section id="pricing" className="max-w-5xl mx-auto px-6 py-24">
      {/* Section Header */}
      <div className="text-center mb-16">
        <span className="font-mono text-xs uppercase tracking-widest text-neon-blue">
          Pricing
        </span>
        <h2 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Simple, seat-based pricing
        </h2>
        <p className="mt-4 text-muted">
          Start free. Scale as your team grows.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
        {/* FREE Tier */}
        <div className="rounded-xl border border-border bg-card p-8">
          <h3 className="font-mono text-lg font-semibold text-foreground">
            Free
          </h3>
          <div className="mt-4 flex items-baseline gap-1">
            <span className="text-3xl font-bold text-foreground">$0</span>
            <span className="text-muted">/forever</span>
          </div>

          <ul className="mt-8 space-y-3">
            {freeTierFeatures.map((feature) => (
              <li key={feature} className="flex items-center gap-3">
                <Check className="h-4 w-4 shrink-0 text-muted" />
                <span className="text-sm text-foreground">{feature}</span>
              </li>
            ))}
          </ul>

          <Link
            href="/waitlist"
            className="mt-8 inline-flex w-full items-center justify-center border border-border bg-background px-6 py-3 rounded-xl font-mono text-sm text-foreground hover:border-foreground/30 transition-colors"
          >
            Join Waitlist
          </Link>
        </div>

        {/* TEAM Tier (Highlighted) */}
        <div className="animated-border relative">
          {/* Popular Badge */}
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 rounded-full bg-neon-blue px-3 py-1 font-mono text-[11px] font-bold text-background">
            Popular
          </span>

          <div className="relative z-10 rounded-xl bg-card p-8">
            <h3 className="font-mono text-lg font-semibold text-foreground">
              Team
            </h3>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-4xl font-bold text-neon-blue text-glow-blue">
                $12
              </span>
              <span className="text-muted">/seat/month</span>
            </div>

            <ul className="mt-8 space-y-3">
              {teamTierFeatures.map((feature) => (
                <li key={feature} className="flex items-center gap-3">
                  <Check className="h-4 w-4 shrink-0 text-neon-blue" />
                  <span className="text-sm text-foreground">{feature}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/waitlist"
              className="mt-8 inline-flex w-full items-center justify-center bg-neon-blue px-6 py-3 rounded-xl font-mono text-sm font-semibold text-background hover:shadow-glow-blue-lg transition-shadow"
            >
              Join Waitlist
            </Link>
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <p className="text-center font-mono text-xs text-muted mt-8">
        All plans include SOC 2 compliance and 99.9% uptime.
      </p>
    </section>
  );
}
