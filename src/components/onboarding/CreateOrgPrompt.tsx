"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";
import { createOrgAction } from "@/app/dashboard/onboarding-actions";

export default function CreateOrgPrompt() {
  const [name, setName] = useState("");
  const [githubOrg, setGithubOrg] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await createOrgAction(name.trim(), githubOrg.trim() || undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create org");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl border-2 border-dashed border-border p-8 text-center"
      >
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-neon-blue/10">
          <Building2 className="h-8 w-8 text-neon-blue" />
        </div>
        <h2 className="mb-2 font-mono text-xl font-bold text-foreground">
          Create Your Organization
        </h2>
        <p className="mb-6 text-sm text-muted">
          Set up your team workspace to onboard developers with AI-powered docs.
        </p>

        <div className="space-y-4 text-left">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Organization Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Zionak Studios"
              className="w-full rounded-lg border border-border bg-background px-4 py-2.5 font-mono text-sm text-foreground placeholder-muted transition-all focus:border-neon-blue/50 focus:outline-none focus:ring-2 focus:ring-neon-blue/20"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              GitHub Organization{" "}
              <span className="text-muted/60">(optional)</span>
            </label>
            <input
              type="text"
              value={githubOrg}
              onChange={(e) => setGithubOrg(e.target.value)}
              placeholder="e.g. zionak-studios"
              className="w-full rounded-lg border border-border bg-background px-4 py-2.5 font-mono text-sm text-foreground placeholder-muted transition-all focus:border-neon-blue/50 focus:outline-none focus:ring-2 focus:ring-neon-blue/20"
            />
          </div>
        </div>

        {error && (
          <p className="mt-3 text-xs text-red-400">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading || !name.trim()}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-4 py-2.5 font-mono text-sm text-neon-blue transition-all hover:border-neon-blue/60 hover:bg-neon-blue/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Building2 className="h-4 w-4" />
          {loading ? "Creating..." : "Create Organization"}
        </button>
      </form>
    </div>
  );
}
