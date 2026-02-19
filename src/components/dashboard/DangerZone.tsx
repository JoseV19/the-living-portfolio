"use client";

import { useState } from "react";
import { AlertTriangle, Trash2, Download } from "lucide-react";
import { useTranslation } from "@/lib/language/useTranslation";

export default function DangerZone() {
  const { t } = useTranslation();
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="space-y-4">
      {/* Delete Portfolio */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-sm font-medium text-foreground">
            {t("settings.deletePortfolio")}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {t("settings.deleteDescription")}
          </p>
        </div>

        {!confirmDelete ? (
          <button
            onClick={() => setConfirmDelete(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 font-mono text-sm text-red-500 transition-all hover:border-red-500/60 hover:bg-red-500/20"
          >
            <Trash2 className="h-4 w-4" />
            {t("common.delete")}
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setConfirmDelete(false)}
              className="rounded-lg border border-border px-4 py-2 font-mono text-sm text-muted transition-colors hover:text-foreground"
            >
              {t("common.cancel")}
            </button>
            <button
              onClick={() => {
                // In production: call deletePortfolio server action
                setConfirmDelete(false);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 font-mono text-sm text-white transition-all hover:bg-red-600"
            >
              <AlertTriangle className="h-4 w-4" />
              {t("settings.confirmDelete")}
            </button>
          </div>
        )}
      </div>

      <div className="h-px bg-border" />

      {/* Export Data */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-sm font-medium text-foreground">
            {t("settings.exportData")}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {t("settings.exportDescription")}
          </p>
        </div>
        <button className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-border px-4 py-2 font-mono text-sm text-muted transition-all hover:border-neon-blue/30 hover:text-foreground">
          <Download className="h-4 w-4" />
          {t("settings.export")}
        </button>
      </div>
    </div>
  );
}
