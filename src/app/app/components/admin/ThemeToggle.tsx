"use client";

import { SegmentedControl, type SegmentedItem } from "@/app/app/components/ui";
import { useTheme, type ThemePreference } from "@/app/hooks/ThemeProvider";

const OPTIONS: SegmentedItem<ThemePreference>[] = [
  { id: "light", icon: "solar:sun-linear", ariaLabel: "Light" },
  { id: "dark", icon: "solar:moon-linear", ariaLabel: "Dark" },
  { id: "system", icon: "solar:monitor-linear", ariaLabel: "System" },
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
    <SegmentedControl
      kind="options"
      ariaLabel="Color theme"
      size="sm"
      fullWidth
      // Before the stored preference is read, nothing is marked selected —
      // guessing would flash the wrong segment for a frame on every load.
      ready={isReady}
      value={preference}
      onChange={setPreference}
      items={OPTIONS}
    />
  );
}
