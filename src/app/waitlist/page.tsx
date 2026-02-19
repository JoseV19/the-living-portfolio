"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Terminal,
  ArrowLeft,
  Send,
  CheckCircle2,
  Building2,
  Mail,
  User,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import { joinWaitlist, type WaitlistResult } from "./actions";
import ThemeToggle from "@/components/ThemeToggle";

export default function WaitlistPage() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<WaitlistResult | null>(null);

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const res = await joinWaitlist(formData);
      setResult(res);
    });
  }

  const isSuccess = result?.success === true;

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-border/50 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <Terminal className="h-5 w-5 text-neon-blue" />
            <span className="font-mono text-base font-bold text-foreground">
              Kitsune
            </span>
          </Link>
          <ThemeToggle />
        </div>
      </nav>

      {/* Background effects */}
      <div className="tech-grid fixed inset-0 opacity-30" />
      <div className="fixed left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2">
        <div className="h-[500px] w-[500px] rounded-full bg-neon-blue/[0.04] blur-[120px]" />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-lg flex-col items-center justify-center px-6 py-16">
        {/* Fox illustration */}
        <div className="mb-8 select-none">
          <Image
            src="/images/kitsune-training.png"
            alt="Kitsune fox working on a laptop"
            width={640}
            height={480}
            className="dark:invert"
            priority
          />
        </div>

        {isSuccess ? (
          /* ── Success State ─────────────────────────────── */
          <div className="w-full animate-fade-in-up text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-green-500/20 bg-green-500/10">
              <CheckCircle2 className="h-8 w-8 text-green-500" />
            </div>
            <h1 className="mb-2 font-mono text-2xl font-bold text-foreground">
              ¡Estás en la lista!
            </h1>
            <p className="mb-8 text-muted">
              Te avisaremos cuando el zorro termine su entrenamiento.
              <br />
              Prepárate para revolucionar tu onboarding.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-2.5 font-mono text-sm text-muted transition-all hover:border-foreground/30 hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al inicio
            </Link>
          </div>
        ) : (
          /* ── Form State ────────────────────────────────── */
          <>
            {/* Badge */}
            <div className="mb-4 w-fit rounded-full border border-neon-orange/20 bg-neon-orange/5 px-4 py-1.5">
              <span className="flex items-center gap-2 font-mono text-xs text-neon-orange">
                <Sparkles className="h-3 w-3" />
                Acceso anticipado
              </span>
            </div>

            <h1 className="mb-2 text-center text-3xl font-bold text-foreground sm:text-4xl">
              Aún estamos entrenando
              <br />
              <span className="text-gradient-landing">al Zorro</span>
            </h1>
            <p className="mb-10 max-w-sm text-center text-muted">
              Déjanos tus datos y te avisaremos cuando termine su entrenamiento.
              Sé de los primeros en probarlo.
            </p>

            <form
              action={handleSubmit}
              className="w-full space-y-4"
            >
              {/* Name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted"
                >
                  Tu nombre
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    placeholder="Juan Pérez"
                    className="w-full rounded-lg border border-border bg-card pl-10 pr-4 py-3 font-mono text-sm text-foreground placeholder:text-muted/50 transition-all focus:border-neon-blue/50 focus:outline-none focus:ring-1 focus:ring-neon-blue/30"
                  />
                </div>
              </div>

              {/* Company */}
              <div>
                <label
                  htmlFor="companyName"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted"
                >
                  Empresa
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    id="companyName"
                    name="companyName"
                    type="text"
                    required
                    placeholder="Acme Corp"
                    className="w-full rounded-lg border border-border bg-card pl-10 pr-4 py-3 font-mono text-sm text-foreground placeholder:text-muted/50 transition-all focus:border-neon-blue/50 focus:outline-none focus:ring-1 focus:ring-neon-blue/30"
                  />
                </div>
              </div>

              {/* Work Email */}
              <div>
                <label
                  htmlFor="workEmail"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted"
                >
                  Correo empresarial
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    id="workEmail"
                    name="workEmail"
                    type="email"
                    required
                    placeholder="juan@acme.com"
                    className="w-full rounded-lg border border-border bg-card pl-10 pr-4 py-3 font-mono text-sm text-foreground placeholder:text-muted/50 transition-all focus:border-neon-blue/50 focus:outline-none focus:ring-1 focus:ring-neon-blue/30"
                  />
                </div>
              </div>

              {/* Error message */}
              {result && !result.success && (
                <p className="rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-2.5 font-mono text-xs text-red-400">
                  {result.error}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isPending}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-neon-blue px-7 py-3.5 font-mono text-sm font-semibold text-background transition-all hover:shadow-glow-blue-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                    Enviando...
                  </>
                ) : (
                  <>
                    Avísame cuando esté listo
                    <Send className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center font-mono text-[11px] text-muted/60">
              Solo usaremos tu correo para notificarte. Sin spam.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
