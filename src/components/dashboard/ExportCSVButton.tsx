"use client";

import { Download } from "lucide-react";
import type { AnalyticsRow } from "@/types/database";

interface ExportCSVButtonProps {
  data: AnalyticsRow[];
  dateRange: number;
}

export default function ExportCSVButton({ data, dateRange }: ExportCSVButtonProps) {
  function handleExport() {
    const headers = ["Date", "Repos Analyzed", "Active Members", "Repo Actions", "Member Actions"];
    const rows = data.map((row) => {
      const repoActions = Object.values(row.click_data?.repo_activity ?? {}).reduce((a, b) => a + b, 0);
      const memberActions = Object.values(row.click_data?.member_activity ?? {}).reduce((a, b) => a + b, 0);
      return [row.period_start, row.views_count, row.unique_visitors, repoActions, memberActions].join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analytics-${dateRange}d-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      onClick={handleExport}
      className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 font-mono text-sm text-muted transition-all hover:border-neon-blue/30 hover:text-neon-blue"
    >
      <Download className="h-4 w-4" />
      Export CSV
    </button>
  );
}
