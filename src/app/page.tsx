import Link from "next/link";
import {
  Github,
  Zap,
  Users,
  BookOpen,
  Brain,
  ArrowRight,
  Star,
  Terminal,
  Shield,
  Globe,
  Code2,
  GitBranch,
  Cpu,
  Layers,
  Lock,
  Sparkles,
} from "lucide-react";
import ParticleField from "@/components/landing/ParticleField";
import LiveTerminal from "@/components/landing/LiveTerminal";
import TechMarquee from "@/components/landing/TechMarquee";
import AnimatedCounter from "@/components/landing/AnimatedCounter";
import ScrollReveal from "@/components/landing/ScrollReveal";
import PricingSection from "@/components/landing/PricingSection";
import FAQSection from "@/components/landing/FAQSection";
import MobileMenu from "@/components/landing/MobileMenu";
import ThemeToggle from "@/components/ThemeToggle";

// ── Data ──────────────────────────────────────────────────

const features = [
  {
    icon: Github,
    title: "GitHub Integration",
    description:
      "Connect any repo — public or private. Kitsune reads the file tree, dependencies, and README without cloning your code.",
  },
  {
    icon: Brain,
    title: "AI-Powered Analysis",
    description:
      "AI identifies key modules, environment variables, setup steps, and architecture patterns in under 60 seconds.",
  },
  {
    icon: Users,
    title: "Team Management",
    description:
      "Invite team members, assign repos, and track who has completed onboarding. Role-based access included.",
  },
  {
    icon: BookOpen,
    title: "Setup Guides",
    description:
      "Auto-generated step-by-step guides for local dev setup, environment variables, and running the project.",
  },
  {
    icon: Layers,
    title: "Architecture Maps",
    description:
      "Visual breakdowns of your codebase structure — modules, services, database schemas, and API endpoints.",
  },
  {
    icon: Shield,
    title: "Enterprise Ready",
    description:
      "SOC 2 compliant, SSO support, audit logs, and 99.9% uptime. Built for teams that ship production code.",
  },
];

const steps = [
  {
    step: "01",
    title: "Connect Your Repos",
    description: "Sign in with GitHub and select the repos your team works on.",
    icon: GitBranch,
  },
  {
    step: "02",
    title: "AI Analyzes Your Code",
    description: "Kitsune reads your codebase and generates onboarding docs automatically.",
    icon: Brain,
  },
  {
    step: "03",
    title: "Assign & Onboard",
    description: "Invite new hires, assign repos, and let them self-serve through structured guides.",
    icon: Users,
  },
];

const previewModules = [
  {
    path: "src/api/",
    desc: "REST endpoints — 14 routes across 3 controllers",
    type: "API",
    typeColor: "bg-blue-500",
    files: 14,
    tags: ["Express", "Validation", "Auth"],
  },
  {
    path: "src/services/",
    desc: "Business logic — payment processing, notifications, user management",
    type: "Core",
    typeColor: "bg-green-500",
    files: 8,
    tags: ["Stripe", "SendGrid", "CRUD"],
    highlighted: true,
  },
  {
    path: "prisma/",
    desc: "Database schema — 12 models, 4 enums, seed scripts",
    type: "Data",
    typeColor: "bg-orange-500",
    files: 3,
    tags: ["PostgreSQL", "Prisma", "Migrations"],
  },
];

const comparisons = [
  {
    before: "Notion doc that goes stale after a week",
    after: "AI-generated docs that stay in sync with your code",
  },
  {
    before: "2 weeks before new hires ship anything",
    after: "Structured onboarding path from day one",
  },
  {
    before: "Senior devs interrupted to explain the codebase",
    after: "Self-serve setup guides and architecture maps",
  },
  {
    before: "Repos are a mystery to new team members",
    after: "Auto-generated architecture maps for every repo",
  },
];

// ── Page ──────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* ══════════════════════════════════════════════════════
          NAVBAR
         ══════════════════════════════════════════════════════ */}
      <nav className="sticky top-0 z-50 border-b border-border/50 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <Terminal className="h-5 w-5 text-neon-blue" />
            <span className="font-mono text-base font-bold text-foreground">
              Kitsune
            </span>
          </Link>

          <div className="hidden items-center gap-6 text-sm text-muted sm:flex">
            <a href="#features" className="transition-colors hover:text-foreground">Features</a>
            <a href="#how-it-works" className="transition-colors hover:text-foreground">How it works</a>
            <a href="#pricing" className="transition-colors hover:text-foreground">Pricing</a>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/waitlist"
              className="hidden rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-4 py-1.5 font-mono text-sm text-neon-blue transition-all hover:border-neon-blue/60 hover:bg-neon-blue/20 hover:shadow-glow-blue sm:inline-flex"
            >
              Get Early Access
            </Link>
            <MobileMenu />
          </div>
        </div>
      </nav>

      {/* ══════════════════════════════════════════════════════
          HERO — with particle field
         ══════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden">
        {/* Layers */}
        <ParticleField />
        <div className="tech-grid absolute inset-0 opacity-40" />
        <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2">
          <div className="h-[600px] w-[600px] rounded-full bg-neon-blue/[0.04] blur-[150px]" />
        </div>
        <div className="vignette absolute inset-0" />

        {/* Orbiting elements */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="animate-orbit">
            <Code2 className="h-5 w-5 text-neon-blue/20" />
          </div>
        </div>
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="animate-orbit-reverse">
            <Cpu className="h-4 w-4 text-neon-orange/20" />
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-6 pb-28 pt-32 text-center sm:pb-36 sm:pt-40">
          {/* Badge */}
          <div className="animate-fade-in-up mx-auto mb-8 w-fit rounded-full border border-neon-blue/20 bg-neon-blue/5 px-4 py-1.5">
            <span className="flex items-center gap-2 font-mono text-xs text-neon-blue">
              <Sparkles className="h-3 w-3" />
              AI-powered developer onboarding
            </span>
          </div>

          {/* Title */}
          <h1 className="animate-fade-in-up animate-delay-100 glitch-hover text-gradient-landing text-5xl font-bold leading-[1.1] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
            Kitsune
            <br />
            Onboard
          </h1>

          {/* Subtitle */}
          <p className="animate-fade-in-up animate-delay-200 mx-auto mt-6 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
            Connect your repos. AI generates onboarding docs.
            <br className="hidden sm:block" />
            New hires ship code <span className="text-foreground">on day one.</span>
          </p>

          {/* CTAs */}
          <div className="animate-fade-in-up animate-delay-300 mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/waitlist"
              className="group relative flex items-center gap-2 rounded-xl bg-neon-blue px-7 py-3.5 font-mono text-sm font-semibold text-background transition-all hover:shadow-glow-blue-lg"
            >
              <span className="relative z-10 flex items-center gap-2">
                Get Early Access
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
            <a
              href="#how-it-works"
              className="flex items-center gap-2 rounded-xl border border-border px-7 py-3.5 font-mono text-sm text-muted transition-all hover:border-foreground/30 hover:text-foreground"
            >
              See How It Works
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Stats row */}
          <div className="animate-fade-in animate-delay-500 mx-auto mt-16 flex items-center justify-center gap-8 font-mono text-sm text-muted sm:gap-12">
            <span className="flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-neon-blue/60" />
              SOC 2 Compliant
            </span>
            <span className="h-3 w-px bg-border" />
            <span className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-neon-blue/60" />
              {"<"}60s Analysis
            </span>
            <span className="h-3 w-px bg-border" />
            <span className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-neon-blue/60" />
              Free for 3 Repos
            </span>
          </div>

          {/* Trust badges */}
          <div className="animate-fade-in animate-delay-600 mx-auto mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
            <div className="flex items-center gap-2 rounded-full border border-border px-3 py-1.5 font-mono text-[11px] text-muted sm:px-4 sm:text-xs">
              <Users className="h-3.5 w-3.5" />
              Used by 50+ Engineering Teams
            </div>
            <div className="flex items-center gap-2 rounded-full border border-border px-3 py-1.5 font-mono text-[11px] text-muted sm:px-4 sm:text-xs">
              <Star className="h-3.5 w-3.5 text-neon-orange" />
              4.9/5 Developer Rating
            </div>
            <div className="flex items-center gap-2 rounded-full border border-border px-3 py-1.5 font-mono text-[11px] text-muted sm:px-4 sm:text-xs">
              <Shield className="h-3.5 w-3.5" />
              SOC 2 Compliant
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          TECH MARQUEE — infinite scroll
         ══════════════════════════════════════════════════════ */}
      <TechMarquee />

      <div className="glow-line-animated mx-auto max-w-2xl" />

      {/* ══════════════════════════════════════════════════════
          LIVE TERMINAL — animated sync demo
         ══════════════════════════════════════════════════════ */}
      <section className="mx-auto max-w-3xl px-6 py-24">
        <ScrollReveal>
          <p className="mb-3 text-center font-mono text-xs uppercase tracking-widest text-neon-blue">
            How analysis works
          </p>
          <h2 className="mb-4 text-center text-3xl font-bold text-foreground sm:text-4xl">
            You <span className="text-gradient-landing">connect a repo</span>. AI reads your codebase.
          </h2>
          <p className="mb-12 text-center text-muted">
            Here&apos;s what happens when you add a repo to your onboarding workspace.
          </p>
        </ScrollReveal>
        <ScrollReveal delay={200}>
          <LiveTerminal />
        </ScrollReveal>
      </section>

      <div className="glow-line-animated mx-auto max-w-2xl" />

      {/* ══════════════════════════════════════════════════════
          PORTFOLIO PREVIEW — browser mockup
         ══════════════════════════════════════════════════════ */}
      <section className="relative mx-auto max-w-5xl px-6 py-24">
        <ScrollReveal>
          <p className="mb-3 text-center font-mono text-xs uppercase tracking-widest text-neon-blue">
            Dashboard preview
          </p>
          <h2 className="mb-4 text-center text-3xl font-bold text-foreground sm:text-4xl">
            What your new hires actually see
          </h2>
          <p className="mb-14 text-center text-muted">
            AI-generated onboarding docs, setup guides, and architecture maps — all from your codebase.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={150}>
          <div className="animated-border rounded-xl">
            <div className="relative z-10 rounded-xl bg-card p-1">
              {/* Browser chrome */}
              <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                <div className="flex gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-red-500/60" />
                  <span className="h-3 w-3 rounded-full bg-yellow-500/60" />
                  <span className="h-3 w-3 rounded-full bg-green-500/60" />
                </div>
                <div className="mx-auto flex items-center gap-2 rounded-md bg-background px-4 py-1 font-mono text-xs text-muted">
                  <Globe className="h-3 w-3" />
                  app.kitsune.dev/acme-corp/payments-api
                </div>
              </div>

              <div className="space-y-6 p-6 sm:p-8">
                {/* Repo header */}
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-gradient-landing text-2xl font-bold sm:text-3xl">
                      payments-api
                    </h3>
                    <p className="mt-1 font-mono text-sm text-muted">acme-corp/payments-api</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/10 px-3 py-1 font-mono text-xs font-medium text-green-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    Analysis Complete
                  </span>
                </div>

                {/* Tab bar */}
                <div className="flex gap-1 border-b border-border">
                  <span className="border-b-2 border-neon-blue px-4 py-2 font-mono text-xs font-medium text-neon-blue">Overview</span>
                  <span className="px-4 py-2 font-mono text-xs text-muted">Setup</span>
                  <span className="px-4 py-2 font-mono text-xs text-muted">Modules</span>
                  <span className="px-4 py-2 font-mono text-xs text-muted">Commands</span>
                </div>

                {/* Module cards */}
                <div className="grid gap-4 sm:grid-cols-3">
                  {previewModules.map((mod) => (
                    <div
                      key={mod.path}
                      className="group relative rounded-lg border border-border bg-background p-4 transition-all duration-300 hover:border-neon-blue/40 hover:shadow-glow-blue"
                    >
                      {mod.highlighted && (
                        <div className="absolute -top-2 right-3 rounded-full bg-neon-orange px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-background drop-shadow-glow-orange">
                          Key Module
                        </div>
                      )}
                      <p className="font-mono text-sm font-semibold text-foreground transition-colors group-hover:text-neon-blue">
                        {mod.path}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{mod.desc}</p>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {mod.tags.map((t) => (
                          <span key={t} className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted">
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="mt-3 flex items-center gap-3 text-[11px] text-muted">
                        <span className="flex items-center gap-1">
                          <span className={`inline-block h-2 w-2 rounded-full ${mod.typeColor}`} />
                          {mod.type}
                        </span>
                        <span className="flex items-center gap-1">
                          <Code2 className="h-3 w-3" />
                          {mod.files} files
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      <div className="glow-line-animated mx-auto max-w-2xl" />

      {/* ══════════════════════════════════════════════════════
          FEATURES — 3×2 grid with scroll reveal
         ══════════════════════════════════════════════════════ */}
      <section id="features" className="mx-auto max-w-5xl px-6 py-24">
        <ScrollReveal>
          <p className="mb-3 text-center font-mono text-xs uppercase tracking-widest text-neon-blue">
            Features
          </p>
          <h2 className="mb-4 text-center text-3xl font-bold text-foreground sm:text-4xl">
            Onboarding that writes itself
          </h2>
          <p className="mb-14 text-center text-muted">
            Stop maintaining wikis. Let AI keep your docs in sync with your code.
          </p>
        </ScrollReveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => (
            <ScrollReveal key={feature.title} delay={i * 100}>
              <div className="group h-full rounded-xl border border-border bg-card p-6 transition-all duration-300 hover:border-neon-blue/40 hover:shadow-glow-blue">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background transition-all duration-300 group-hover:border-neon-blue/30 group-hover:shadow-glow-blue">
                  <feature.icon className="h-5 w-5 text-muted transition-colors group-hover:text-neon-blue" />
                </div>
                <h3 className="mb-2 font-mono text-sm font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted">{feature.description}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <div className="glow-line-animated mx-auto max-w-2xl" />

      {/* ══════════════════════════════════════════════════════
          BEFORE / AFTER COMPARISON
         ══════════════════════════════════════════════════════ */}
      <section className="mx-auto max-w-4xl px-6 py-24">
        <ScrollReveal>
          <p className="mb-3 text-center font-mono text-xs uppercase tracking-widest text-neon-blue">
            Why switch
          </p>
          <h2 className="mb-14 text-center text-3xl font-bold text-foreground sm:text-4xl">
            The old way vs. <span className="text-gradient-landing">Kitsune</span>
          </h2>
        </ScrollReveal>

        <div className="space-y-4">
          {comparisons.map((item, i) => (
            <ScrollReveal key={i} delay={i * 80}>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-red-500/10 bg-red-500/[0.03] px-5 py-4">
                  <span className="mb-1 inline-block font-mono text-[10px] uppercase tracking-widest text-red-400/60">
                    Before
                  </span>
                  <p className="text-sm text-muted line-through decoration-red-500/30">
                    {item.before}
                  </p>
                </div>
                <div className="rounded-lg border border-neon-blue/10 bg-neon-blue/[0.03] px-5 py-4">
                  <span className="mb-1 inline-block font-mono text-[10px] uppercase tracking-widest text-neon-blue/60">
                    After
                  </span>
                  <p className="text-sm text-foreground">{item.after}</p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <div className="glow-line-animated mx-auto max-w-2xl" />

      {/* ══════════════════════════════════════════════════════
          HOW IT WORKS — with step icons
         ══════════════════════════════════════════════════════ */}
      <section id="how-it-works" className="mx-auto max-w-4xl px-6 py-24">
        <ScrollReveal>
          <p className="mb-3 text-center font-mono text-xs uppercase tracking-widest text-neon-blue">
            How it works
          </p>
          <h2 className="mb-14 text-center text-3xl font-bold text-foreground sm:text-4xl">
            Three steps. That&apos;s it.
          </h2>
        </ScrollReveal>

        <div className="relative grid gap-8 sm:grid-cols-3">
          {/* Connecting line */}
          <div className="absolute left-0 right-0 top-12 hidden h-px sm:block">
            <div className="glow-line h-full w-full" />
          </div>

          {steps.map((item, i) => (
            <ScrollReveal key={item.step} delay={i * 150}>
              <div className="relative text-center">
                <div className="pulse-ring relative mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-border bg-card">
                  <item.icon className="h-7 w-7 text-neon-blue" />
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-neon-blue font-mono text-[11px] font-bold text-background">
                    {item.step}
                  </span>
                </div>
                <h3 className="mb-2 font-mono text-sm font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted">{item.description}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <div className="glow-line-animated mx-auto max-w-2xl" />

      {/* ══════════════════════════════════════════════════════
          ANIMATED STATS — counters
         ══════════════════════════════════════════════════════ */}
      <section className="mx-auto max-w-4xl px-6 py-24">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {[
            { target: 50, suffix: "+", label: "Engineering Teams" },
            { target: 2400, suffix: "+", label: "Repos Analyzed" },
            { target: 12, suffix: "s", label: "Avg Analysis Time" },
            { target: 73, suffix: "%", label: "Faster Onboarding" },
          ].map((stat) => (
            <ScrollReveal key={stat.label}>
              <div className="text-center">
                <p className="font-mono text-3xl font-bold text-neon-blue text-glow-blue sm:text-4xl">
                  <AnimatedCounter target={stat.target} suffix={stat.suffix} />
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-muted">
                  {stat.label}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          PRICING — Free vs Pro
         ══════════════════════════════════════════════════════ */}
      <ScrollReveal>
        <PricingSection />
      </ScrollReveal>

      <div className="glow-line-animated mx-auto max-w-2xl" />

      {/* ══════════════════════════════════════════════════════
          FAQ
         ══════════════════════════════════════════════════════ */}
      <ScrollReveal>
        <FAQSection />
      </ScrollReveal>

      <div className="glow-line-animated mx-auto max-w-2xl" />

      {/* ══════════════════════════════════════════════════════
          FINAL CTA
         ══════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden border-t border-border">
        <div className="tech-grid absolute inset-0 opacity-50" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="h-[500px] w-[500px] rounded-full bg-neon-blue/[0.03] blur-[120px]" />
        </div>
        <div className="absolute right-1/4 top-1/4">
          <div className="h-[200px] w-[200px] rounded-full bg-neon-orange/[0.02] blur-[80px]" />
        </div>

        <div className="relative z-10 mx-auto max-w-2xl px-6 py-28 text-center sm:py-36">
          <ScrollReveal>
            <h2 className="text-gradient-landing text-4xl font-bold sm:text-5xl md:text-6xl">
              Onboard devs,
              <br />
              not write wikis.
            </h2>
            <p className="mx-auto mt-6 max-w-md text-lg text-muted">
              Your codebase already has the answers. Kitsune turns them into onboarding docs.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/waitlist"
                className="group flex items-center gap-2 rounded-xl bg-neon-blue px-8 py-4 font-mono text-sm font-semibold text-background transition-all hover:shadow-glow-blue-lg"
              >
                Join the Waitlist
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <p className="mt-5 font-mono text-xs text-muted">
              Free for up to 3 repos &middot; No credit card required
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          FOOTER
         ══════════════════════════════════════════════════════ */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-neon-blue" />
            <span className="font-mono text-sm text-muted">Kitsune</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-muted">
            <a href="#pricing" className="transition-colors hover:text-foreground">Pricing</a>
            <Link href="/waitlist" className="transition-colors hover:text-foreground">Early Access</Link>
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
