"use client";

import { useState } from "react";
import { Copy, Check, Terminal, Key } from "lucide-react";
import type { RepoCommand, EnvVariable } from "@/types/onboarding";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={handleCopy}
      className="rounded p-1 text-muted transition-colors hover:text-neon-blue"
      title="Copy"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-400" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </button>
  );
}

export default function CommandsPanel({
  commands,
  envVariables,
}: {
  commands: RepoCommand[];
  envVariables: EnvVariable[];
}) {
  return (
    <div className="space-y-8">
      {/* Commands */}
      {commands.length > 0 && (
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Terminal className="h-4 w-4 text-neon-blue" />
            <h3 className="font-mono text-sm font-semibold text-foreground">
              Commands
            </h3>
          </div>
          <div className="space-y-2">
            {commands.map((cmd) => (
              <div
                key={cmd.command}
                className="rounded-lg border border-border bg-card p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">
                    {cmd.label}
                  </span>
                  <CopyButton text={cmd.command} />
                </div>
                <code className="mt-1 block font-mono text-sm text-neon-blue">
                  {cmd.command}
                </code>
                {cmd.note && (
                  <p className="mt-1 text-[10px] text-muted/70">{cmd.note}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Env Variables */}
      {envVariables.length > 0 && (
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Key className="h-4 w-4 text-neon-blue" />
            <h3 className="font-mono text-sm font-semibold text-foreground">
              Environment Variables
            </h3>
          </div>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-card">
                  <th className="px-4 py-2 font-mono text-xs font-medium text-muted">
                    Name
                  </th>
                  <th className="px-4 py-2 font-mono text-xs font-medium text-muted">
                    Description
                  </th>
                  <th className="px-4 py-2 font-mono text-xs font-medium text-muted">
                    Required
                  </th>
                  <th className="px-4 py-2 font-mono text-xs font-medium text-muted">
                    Example
                  </th>
                </tr>
              </thead>
              <tbody>
                {envVariables.map((v) => (
                  <tr
                    key={v.name}
                    className="border-b border-border last:border-0"
                  >
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-1.5">
                        <code className="font-mono text-xs text-neon-blue">
                          {v.name}
                        </code>
                        <CopyButton text={v.name} />
                      </div>
                    </td>
                    <td className="px-4 py-2 text-xs text-muted">
                      {v.description}
                    </td>
                    <td className="px-4 py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          v.required
                            ? "bg-red-500/20 text-red-400"
                            : "bg-gray-500/20 text-gray-400"
                        }`}
                      >
                        {v.required ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-2 font-mono text-xs text-muted">
                      {v.example ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {commands.length === 0 && envVariables.length === 0 && (
        <p className="py-8 text-center text-sm text-muted">
          No commands or environment variables identified.
        </p>
      )}
    </div>
  );
}
