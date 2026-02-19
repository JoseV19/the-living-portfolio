"use client";

interface DateRangeSelectorProps {
  value: number;
  onChange: (days: number) => void;
}

const ranges = [7, 14, 30, 90] as const;

export default function DateRangeSelector({
  value,
  onChange,
}: DateRangeSelectorProps) {
  return (
    <div className="flex gap-2">
      {ranges.map((days) => (
        <button
          key={days}
          onClick={() => onChange(days)}
          className={`rounded-lg border px-3 py-1.5 font-mono text-sm transition-all ${
            value === days
              ? "bg-neon-blue/10 text-neon-blue border-neon-blue/30"
              : "text-muted border-border hover:text-foreground hover:border-neon-blue/20"
          }`}
        >
          {days}d
        </button>
      ))}
    </div>
  );
}
