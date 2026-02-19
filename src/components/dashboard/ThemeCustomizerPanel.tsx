"use client";

import { useEffect, useRef, useState } from "react";
import { X, RotateCcw } from "lucide-react";
import Switch from "@/components/ui/Switch";
import { useThemeCustomizer } from "@/hooks/useThemeCustomizer";
import { THEME_PRESETS } from "@/lib/theme-customizer/presets";
import type {
  ThemePresetId,
  CardStyle,
  BorderRadius,
  LayoutDensity,
} from "@/lib/theme-customizer/types";

interface ThemeCustomizerPanelProps {
  onClose: () => void;
}

function hexToRGBTriplet(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r} ${g} ${b}`;
}

function rgbTripletToHex(triplet: string): string {
  return (
    "#" +
    triplet
      .split(" ")
      .map((n) => parseInt(n).toString(16).padStart(2, "0"))
      .join("")
  );
}

function darkenForLight(triplet: string): string {
  return triplet
    .split(" ")
    .map((n) => Math.max(30, Math.round(parseInt(n) * 0.65)).toString())
    .join(" ");
}

const CARD_STYLES: { value: CardStyle; label: string; desc: string }[] = [
  { value: "default", label: "Default", desc: "Flat border" },
  { value: "glass", label: "Glass", desc: "Blur + transparent" },
  { value: "bordered", label: "Bordered", desc: "Thick + shadow" },
];

const RADII: { value: BorderRadius; label: string; radius: string }[] = [
  { value: "sharp", label: "Sharp", radius: "4px" },
  { value: "rounded", label: "Rounded", radius: "12px" },
  { value: "pill", label: "Pill", radius: "20px" },
];

const DENSITIES: { value: LayoutDensity; label: string }[] = [
  { value: "comfortable", label: "Comfortable" },
  { value: "compact", label: "Compact" },
];

export default function ThemeCustomizerPanel({
  onClose,
}: ThemeCustomizerPanelProps) {
  const {
    config,
    setPreset,
    setCustomPrimary,
    setCustomSecondary,
    setCardStyle,
    setBorderRadius,
    setGlowEnabled,
    setDensity,
    resetToDefaults,
  } = useThemeCustomizer();

  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Slide-in animation
  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  function handleClose() {
    setVisible(false);
    setTimeout(onClose, 300);
  }

  const activePreset = THEME_PRESETS.find((p) => p.id === config.preset);
  const hasCustomColors = config.customPrimary || config.customSecondary;

  const primaryHex = config.customPrimary
    ? rgbTripletToHex(config.customPrimary.dark)
    : activePreset
      ? rgbTripletToHex(activePreset.primary.dark)
      : "#00FFFF";

  const secondaryHex = config.customSecondary
    ? rgbTripletToHex(config.customSecondary.dark)
    : activePreset
      ? rgbTripletToHex(activePreset.secondary.dark)
      : "#FF8C00";

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[60] bg-black/50 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleClose}
      />

      {/* Panel */}
      <div
        ref={panelRef}
        className={`fixed inset-y-0 right-0 z-[70] w-80 overflow-y-auto border-l border-border bg-background transition-transform duration-300 ${
          visible ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="p-5">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-mono text-lg font-bold text-foreground">
              Customize
            </h2>
            <button
              onClick={handleClose}
              className="rounded-lg p-1.5 text-muted hover:bg-card hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* ── Presets ─────────────────────────────────────── */}
          <section className="mb-6">
            <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">
              Theme Presets
            </p>
            <div className="grid grid-cols-3 gap-2">
              {THEME_PRESETS.map((preset) => {
                const isActive = config.preset === preset.id && !hasCustomColors;
                return (
                  <button
                    key={preset.id}
                    onClick={() => setPreset(preset.id as ThemePresetId)}
                    className={`flex flex-col items-center gap-1.5 rounded-lg border p-2.5 transition-all ${
                      isActive
                        ? "border-neon-blue/50 bg-neon-blue/5"
                        : "border-border hover:border-neon-blue/30"
                    }`}
                  >
                    <div
                      className={`h-6 w-6 rounded-full ${
                        isActive ? "ring-2 ring-neon-blue ring-offset-2 ring-offset-background" : ""
                      }`}
                      style={{ backgroundColor: preset.swatchHex }}
                    />
                    <span className="font-mono text-[10px] text-muted">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* ── Accent Colors ───────────────────────────────── */}
          <section className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-mono text-xs uppercase tracking-wider text-muted">
                Accent Colors
              </p>
              {hasCustomColors && (
                <button
                  onClick={() => {
                    setCustomPrimary(null);
                    setCustomSecondary(null);
                  }}
                  className="font-mono text-[10px] text-neon-blue hover:underline"
                >
                  Reset to preset
                </button>
              )}
            </div>
            <div className="flex gap-4">
              <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-lg border border-border p-2.5 transition-all hover:border-neon-blue/30">
                <input
                  type="color"
                  value={primaryHex}
                  onChange={(e) => {
                    const dark = hexToRGBTriplet(e.target.value);
                    setCustomPrimary({ dark, light: darkenForLight(dark) });
                  }}
                  className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="font-mono text-xs text-muted">Primary</span>
              </label>
              <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-lg border border-border p-2.5 transition-all hover:border-neon-blue/30">
                <input
                  type="color"
                  value={secondaryHex}
                  onChange={(e) => {
                    const dark = hexToRGBTriplet(e.target.value);
                    setCustomSecondary({ dark, light: darkenForLight(dark) });
                  }}
                  className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="font-mono text-xs text-muted">Secondary</span>
              </label>
            </div>
          </section>

          {/* ── Card Style ──────────────────────────────────── */}
          <section className="mb-6">
            <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">
              Card Style
            </p>
            <div className="flex gap-2">
              {CARD_STYLES.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setCardStyle(s.value)}
                  className={`flex-1 rounded-lg border p-2.5 text-center transition-all ${
                    config.cardStyle === s.value
                      ? "border-neon-blue/50 bg-neon-blue/5"
                      : "border-border hover:border-neon-blue/30"
                  }`}
                >
                  <p className="font-mono text-xs font-medium text-foreground">
                    {s.label}
                  </p>
                  <p className="font-mono text-[10px] text-muted">{s.desc}</p>
                </button>
              ))}
            </div>
          </section>

          {/* ── Border Radius ───────────────────────────────── */}
          <section className="mb-6">
            <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">
              Border Radius
            </p>
            <div className="flex gap-2">
              {RADII.map((r) => (
                <button
                  key={r.value}
                  onClick={() => setBorderRadius(r.value)}
                  className={`flex flex-1 flex-col items-center gap-1.5 rounded-lg border p-2.5 transition-all ${
                    config.borderRadius === r.value
                      ? "border-neon-blue/50 bg-neon-blue/5"
                      : "border-border hover:border-neon-blue/30"
                  }`}
                >
                  <div
                    className="h-6 w-10 border-2 border-neon-blue/40 bg-neon-blue/10"
                    style={{ borderRadius: r.radius }}
                  />
                  <span className="font-mono text-[10px] text-muted">
                    {r.label}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* ── Glow Effects ────────────────────────────────── */}
          <section className="mb-6">
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="font-mono text-xs font-medium text-foreground">
                  Glow Effects
                </p>
                <p className="font-mono text-[10px] text-muted">
                  Neon text & box shadows
                </p>
              </div>
              <Switch
                checked={config.glowEnabled}
                onCheckedChange={setGlowEnabled}
              />
            </div>
          </section>

          {/* ── Layout Density ──────────────────────────────── */}
          <section className="mb-6">
            <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">
              Layout Density
            </p>
            <div className="flex gap-2">
              {DENSITIES.map((d) => (
                <button
                  key={d.value}
                  onClick={() => setDensity(d.value)}
                  className={`flex-1 rounded-lg border p-2.5 text-center transition-all ${
                    config.density === d.value
                      ? "border-neon-blue/50 bg-neon-blue/5"
                      : "border-border hover:border-neon-blue/30"
                  }`}
                >
                  <span className="font-mono text-xs font-medium text-foreground">
                    {d.label}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* ── Reset ───────────────────────────────────────── */}
          <button
            onClick={() => {
              resetToDefaults();
              handleClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 font-mono text-sm text-muted transition-all hover:border-red-500/30 hover:text-red-500"
          >
            <RotateCcw className="h-4 w-4" />
            Reset to Defaults
          </button>
        </div>
      </div>
    </>
  );
}
