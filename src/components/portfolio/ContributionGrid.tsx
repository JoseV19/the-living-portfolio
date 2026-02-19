"use client";

/**
 * GitHub-style contribution heatmap in the neon-blue palette.
 * Uses deterministic mock data (52 weeks x 7 days) with higher
 * weekday activity and lower weekend activity.
 */

const WEEKS = 52;
const DAYS = 7;

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const DAY_LABELS: Record<number, string> = {
  1: "Mon",
  3: "Wed",
  5: "Fri",
};

// Intensity levels: 0 = empty, 1-4 = neon-blue at increasing opacity
const LEVEL_CLASSES = [
  "bg-border/30",
  "bg-neon-blue/10",
  "bg-neon-blue/25",
  "bg-neon-blue/50",
  "bg-neon-blue/80",
];

/** Simple seeded pseudo-random number generator (mulberry32). */
function seededRandom(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface CellData {
  count: number;
  level: number;
  date: string;
}

function generateMockData(): CellData[][] {
  const rng = seededRandom(42);
  const today = new Date(2026, 1, 14); // Feb 14, 2026
  const grid: CellData[][] = [];

  // We build 52 columns (weeks), each with 7 rows (days, Sun=0..Sat=6).
  // The most recent week is the rightmost column.
  for (let week = 0; week < WEEKS; week++) {
    const column: CellData[] = [];
    for (let day = 0; day < DAYS; day++) {
      const daysAgo = (WEEKS - 1 - week) * 7 + (6 - day);
      const cellDate = new Date(today);
      cellDate.setDate(cellDate.getDate() - daysAgo);

      const isWeekend = day === 0 || day === 6; // Sunday or Saturday
      const r = rng();

      let count: number;
      if (isWeekend) {
        // Lower weekend activity
        if (r < 0.5) count = 0;
        else if (r < 0.7) count = Math.floor(r * 3) + 1;
        else if (r < 0.85) count = Math.floor(r * 5) + 2;
        else count = Math.floor(r * 8) + 3;
      } else {
        // Higher weekday activity
        if (r < 0.2) count = 0;
        else if (r < 0.45) count = Math.floor(r * 4) + 1;
        else if (r < 0.7) count = Math.floor(r * 7) + 3;
        else if (r < 0.9) count = Math.floor(r * 10) + 5;
        else count = Math.floor(r * 15) + 8;
      }

      // Seasonal variation: more activity in certain periods
      const weekOfYear = week % 52;
      if (weekOfYear > 10 && weekOfYear < 20) {
        count = Math.floor(count * 1.3);
      }
      if (weekOfYear > 35 && weekOfYear < 45) {
        count = Math.floor(count * 1.5);
      }

      let level: number;
      if (count === 0) level = 0;
      else if (count <= 2) level = 1;
      else if (count <= 5) level = 2;
      else if (count <= 9) level = 3;
      else level = 4;

      const yyyy = cellDate.getFullYear();
      const mm = String(cellDate.getMonth() + 1).padStart(2, "0");
      const dd = String(cellDate.getDate()).padStart(2, "0");

      column.push({
        count,
        level,
        date: `${yyyy}-${mm}-${dd}`,
      });
    }
    grid.push(column);
  }

  return grid;
}

/** Determine which month labels to show above each week column. */
function getMonthPositions(grid: CellData[][]) {
  const positions: { label: string; col: number }[] = [];
  let lastMonth = -1;

  for (let week = 0; week < grid.length; week++) {
    // Use the first day (Sunday) of the week to determine the month
    const dateStr = grid[week][0].date;
    const month = parseInt(dateStr.split("-")[1], 10) - 1;
    if (month !== lastMonth) {
      positions.push({ label: MONTH_LABELS[month], col: week });
      lastMonth = month;
    }
  }

  return positions;
}

export default function ContributionGrid() {
  const grid = generateMockData();
  const monthPositions = getMonthPositions(grid);

  // Calculate total contributions
  const totalContributions = grid.reduce(
    (sum, week) => sum + week.reduce((wSum, cell) => wSum + cell.count, 0),
    0
  );

  return (
    <section className="mx-auto max-w-4xl px-6 py-16">
      <h2 className="mb-2 text-center font-mono text-2xl font-bold text-foreground">
        Contribution Activity
      </h2>
      <p className="mb-8 text-center font-mono text-sm text-muted">
        {totalContributions.toLocaleString()} contributions in the last year
      </p>

      {/* Scrollable container for mobile */}
      <div className="overflow-x-auto">
        <div className="inline-block min-w-max">
          {/* Month labels row */}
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

          {/* Grid: day labels + cells */}
          <div className="flex gap-0">
            {/* Day-of-week labels */}
            <div
              className="flex flex-col"
              style={{ gap: "3px", width: "32px", paddingTop: "0px" }}
            >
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
              <div
                key={weekIndex}
                className="flex flex-col"
                style={{ gap: "3px" }}
              >
                {week.map((cell, dayIndex) => (
                  <div
                    key={dayIndex}
                    title={`${cell.date}: ${cell.count} contribution${cell.count !== 1 ? "s" : ""}`}
                    className={`rounded-sm ${LEVEL_CLASSES[cell.level]} transition-colors duration-150 hover:ring-1 hover:ring-neon-blue/50`}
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
    </section>
  );
}
