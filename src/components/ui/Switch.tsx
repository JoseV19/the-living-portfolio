"use client";

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
}

export default function Switch({
  checked,
  onCheckedChange,
  disabled = false,
  id,
}: SwitchProps) {
  return (
    <button
      id={id}
      role="switch"
      type="button"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={`
        relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center
        rounded-full border-2 transition-all duration-300 focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-neon-blue/50 focus-visible:ring-offset-2
        focus-visible:ring-offset-background
        disabled:cursor-not-allowed disabled:opacity-40
        ${
          checked
            ? "border-neon-blue bg-neon-blue/20 shadow-glow-blue"
            : "border-border bg-card"
        }
      `}
    >
      <span
        className={`
          pointer-events-none inline-block h-4 w-4 rounded-full
          shadow-lg transition-all duration-300
          ${
            checked
              ? "translate-x-5 bg-neon-blue drop-shadow-glow-blue"
              : "translate-x-0.5 bg-muted"
          }
        `}
      />
    </button>
  );
}
