"use client";

import type { HourlyActivity } from "@/types/database";

interface ActivityHeatmapProps {
  hourlyActivity: HourlyActivity[];
  dateRange: number;
}

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const DAY_LABELS: Record<number, string> = {
  1: "Mon",
  3: "Wed",
  5: "Fri",
};

const LEVEL_CLASSES = [
  "bg-border/30",
  "bg-neon-blue/10",
  "bg-neon-blue/25",
  "bg-neon-blue/50",
  "bg-neon-blue/80",
];

interface CellData {
  count: number;
  level: number;
  date: string;
}

function getLevel(count: number): number {
  if (count === 0) return 0;
  if (count <= 3) return 1;
  if (count <= 8) return 2;
  if (count <= 15) return 3;
  return 4;
}

export default function ActivityHeatmap({ hourlyActivity, dateRange }: ActivityHeatmapProps) {
  // Aggregate hourly data into daily totals
  const dailyTotals: Record<string, number> = {};
  for (const entry of hourlyActivity) {
    dailyTotals[entry.date] = (dailyTotals[entry.date] ?? 0) + entry.action_count;
  }

  // Filter to the selected date range
  const now = new Date();
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - dateRange);
  const cutoffStr = cutoff.toISOString().split("T")[0];

  const filteredDates = Object.keys(dailyTotals)
    .filter((d) => d >= cutoffStr)
    .sort();

  if (filteredDates.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="mb-4 font-mono text-lg font-semibold text-foreground">
          Activity Heatmap
        </h3>
        <div className="flex h-32 items-center justify-center text-muted">
          No activity data yet.
        </div>
      </div>
    );
  }

  // Build grid: columns are weeks, rows are days (0=Sun..6=Sat)
  // Find the start of the week (Sunday) for the first date
  const firstDate = new Date(filteredDates[0] + "T00:00:00");
  const startOfWeek = new Date(firstDate);
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

  const lastDate = new Date(filteredDates[filteredDates.length - 1] + "T00:00:00");
  const endOfWeek = new Date(lastDate);
  endOfWeek.setDate(endOfWeek.getDate() + (6 - endOfWeek.getDay()));

  const grid: CellData[][] = [];
  const current = new Date(startOfWeek);

  while (current <= endOfWeek) {
    const week: CellData[] = [];
    for (let day = 0; day < 7; day++) {
      const yyyy = current.getFullYear();
      const mm = String(current.getMonth() + 1).padStart(2, "0");
      const dd = String(current.getDate()).padStart(2, "0");
      const dateStr = `${yyyy}-${mm}-${dd}`;
      const count = dailyTotals[dateStr] ?? 0;
      const isInRange = dateStr >= cutoffStr;

      week.push({
        count: isInRange ? count : -1,
        level: isInRange ? getLevel(count) : -1,
        date: dateStr,
      });
      current.setDate(current.getDate() + 1);
    }
    grid.push(week);
  }

  // Month label positions
  const monthPositions: { label: string; col: number }[] = [];
  let lastMonth = -1;
  for (let week = 0; week < grid.length; week++) {
    const dateStr = grid[week][0].date;
    const month = parseInt(dateStr.split("-")[1], 10) - 1;
    if (month !== lastMonth) {
      monthPositions.push({ label: MONTH_LABELS[month], col: week });
      lastMonth = month;
    }
  }

  const totalActions = filteredDates.reduce((sum, d) => sum + (dailyTotals[d] ?? 0), 0);

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="mb-1 font-mono text-lg font-semibold text-foreground">
        Activity Heatmap
      </h3>
      <p className="mb-4 font-mono text-xs text-muted">
        {totalActions.toLocaleString()} actions in the last {dateRange} days
      </p>

      <div className="overflow-x-auto">
        <div className="inline-block min-w-max">
          {/* Month labels */}
          <div className="mb-1 flex" style={{ paddingLeft: "32px" }}>
            {monthPositions.map(({ label, col }, i) => (
              <span
                key={`${label}-${i}`}
                className="font-mono text-[10px] text-muted"
                style={{
                  position: "relative",
                  left: `${col * 14}px`,
                  marginRight:
                    i < monthPositions.length - 1
                      ? `${((monthPositions[i + 1]?.col ?? col) - col) * 14 - 28}px`
                      : undefined,
                  width: "28px",
                }}
              >
                {label}
              </span>
            ))}
          </div>

          {/* Grid */}
          <div className="flex gap-0">
            {/* Day labels */}
            <div className="flex flex-col" style={{ gap: "3px", width: "32px" }}>
              {Array.from({ length: 7 }).map((_, dayIndex) => (
                <div
                  key={dayIndex}
                  className="flex items-center justify-end pr-2 font-mono text-[10px] text-muted"
                  style={{ height: "11px" }}
                >
                  {DAY_LABELS[dayIndex] ?? ""}
                </div>
              ))}
            </div>

            {/* Week columns */}
            {grid.map((week, weekIndex) => (
              <div key={weekIndex} className="flex flex-col" style={{ gap: "3px" }}>
                {week.map((cell, dayIndex) => (
                  <div
                    key={dayIndex}
                    title={
                      cell.level >= 0
                        ? `${cell.date}: ${cell.count} action${cell.count !== 1 ? "s" : ""}`
                        : ""
                    }
                    className={`rounded-sm ${
                      cell.level >= 0 ? LEVEL_CLASSES[cell.level] : "bg-transparent"
                    } transition-colors duration-150 ${
                      cell.level >= 0 ? "hover:ring-1 hover:ring-neon-blue/50" : ""
                    }`}
                    style={{ width: "11px", height: "11px" }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-end gap-2 font-mono text-[10px] text-muted">
        <span>Less</span>
        {LEVEL_CLASSES.map((cls, i) => (
          <div
            key={i}
            className={`rounded-sm ${cls}`}
            style={{ width: "11px", height: "11px" }}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
