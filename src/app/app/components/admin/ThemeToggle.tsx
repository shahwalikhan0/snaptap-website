"use client";

import { Icon } from "@iconify/react";
import { cn } from "@/app/utils/cn";
import { useTheme, type ThemePreference } from "@/app/hooks/ThemeProvider";

const OPTIONS: { id: ThemePreference; icon: string; label: string }[] = [
  { id: "light", icon: "solar:sun-linear", label: "Light" },
  { id: "dark", icon: "solar:moon-linear", label: "Dark" },
  { id: "system", icon: "solar:monitor-linear", label: "System" },
];

/**
 * Three-way theme control for the admin rail.
 *
 * Three states, not a two-way switch: "system" has to be reachable, because
 * a binary toggle silently pins the choice the first time it is touched and
 * the app then stops following the OS at dusk. The stored value is the
 * *preference*, so "system" keeps tracking rather than freezing whatever it
 * resolved to when it was picked.
 *
 * Rendered as a segmented control over icons so it fits the rail's width
 * without a label per option; each still carries its name for assistive tech
 * and as a tooltip.
 */
export function ThemeToggle() {
  const { preference, setPreference, isReady } = useTheme();

  return (
    <div
      role="radiogroup"
      aria-label="Color theme"
      className="flex items-center gap-0.5 rounded-full bg-surface-inset p-0.5"
    >
      {OPTIONS.map((opt) => {
        // Before the stored preference is read, nothing is marked selected —
        // guessing would flash the wrong pill for a frame on every load.
        const isActive = isReady && preference === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={opt.label}
            title={opt.label}
            onClick={() => setPreference(opt.id)}
            className={cn(
              "flex flex-1 items-center justify-center rounded-full py-1.5 transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60",
              isActive
                ? "bg-surface-card text-brand-text shadow-card"
                : "text-content-subtle hover:text-content",
            )}
          >
            <Icon icon={opt.icon} width={16} />
          </button>
        );
      })}
    </div>
  );
}
