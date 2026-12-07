/**
 * JS mirror of the design tokens.
 *
 * The canonical source is `src/app/globals.css` — that is what generates the
 * Tailwind utilities. This file exists only for consumers that cannot use a
 * CSS class:
 *
 *   • the antd theme (`ConfigProvider`, see components/AntdProvider.tsx)
 *   • charting libraries that take colours as props (recharts `stroke`, `fill`)
 *   • antd `Slider` / `Progress` style props
 *   • `framer-motion` animatable style values
 *
 * **In JSX, always prefer the Tailwind class** (`bg-brand`, `text-content`)
 * over importing from here. Reach for these only when the value has to be a
 * JS string.
 *
 * ── Why this file is split by theme ──
 * A CSS variable follows `data-theme` on its own; a JS constant cannot. So
 * every consumer here has to be handed the palette for the *resolved* theme,
 * which is what `usePalette()` does. A component that imports a flat constant
 * and uses it as a colour is frozen in light mode — that is the one way to
 * reintroduce the dark-mode break the semantic layer exists to prevent.
 */

export interface Palette {
  /** Interface brand — buttons, active states, links. Follows the theme. */
  brand: string;
  brandHover: string;
  brandSubtle: string;
  brandText: string;
  /** Identity blue. Deliberately the same in both themes. */
  accent: string;

  canvas: string;
  card: string;
  inset: string;
  line: string;
  lineStrong: string;

  content: string;
  contentMuted: string;
  contentSubtle: string;
  /** Placeholder text. One step stronger than `contentSubtle` because a
   *  placeholder is real content (a format hint) and must clear AA. */
  contentPlaceholder: string;

  success: string;
  warning: string;
  danger: string;
}

/** Mirrors the `:root` semantic block in globals.css. */
export const LIGHT: Palette = {
  brand: "#00729f",
  brandHover: "#005a80",
  brandSubtle: "#eef8fc",
  brandText: "#005a80",
  accent: "#00a8de",

  canvas: "#f1f4f9",
  card: "#ffffff",
  inset: "#f7f9fc",
  line: "#dde3ec",
  lineStrong: "#c6cedb",

  content: "#19202a",
  contentMuted: "#556273",
  contentSubtle: "#9aa5b6",
  contentPlaceholder: "#636f80",

  success: "#059669",
  warning: "#d97706",
  danger: "#dc2626",
};

/** Mirrors the `:root[data-theme="dark"]` block in globals.css. */
export const DARK: Palette = {
  brand: "#0090c4",
  brandHover: "#36a6d3",
  brandSubtle: "#06293a",
  brandText: "#76c4e4",
  accent: "#00a8de",

  canvas: "#0f141c",
  card: "#19202a",
  inset: "#141a23",
  line: "#2a333f",
  lineStrong: "#3e4957",

  content: "#f7f9fc",
  contentMuted: "#9aa5b6",
  contentSubtle: "#717f92",
  contentPlaceholder: "#9aa5b6",

  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
};

export const PALETTES = { light: LIGHT, dark: DARK } as const;

/**
 * The radius scale, in px. `rounded-control` / `rounded-brand` /
 * `rounded-card` are the CSS equivalents — see the Radius block in
 * globals.css for which one an element should take.
 */
export const RADIUS_CONTROL = 10;
export const RADIUS_BRAND = 12;
export const RADIUS_CARD = 16;

/** Matches --font-sans in globals.css. */
export const FONT_SANS =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/**
 * @deprecated The marketing pages are light-only and still import this.
 * Themed screens use `usePalette()` or a Tailwind role class. Do not add
 * new usages — a literal here cannot follow the theme.
 */
export const BRAND = {
  blue: LIGHT.accent,
  blueDark: LIGHT.brand,
  blueDeep: LIGHT.brandHover,
  grayDark: "#2e2e2e",
  grayMedium: "#555555",
  grayLight: "#888888",
} as const;

/** @deprecated As `BRAND` above — use `usePalette()` on a themed screen. */
export const SURFACE = {
  line: LIGHT.line,
  lineStrong: LIGHT.lineStrong,
  muted: LIGHT.contentSubtle,
} as const;
