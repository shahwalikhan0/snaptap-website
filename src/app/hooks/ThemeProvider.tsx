"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { PALETTES, type Palette } from "@/app/utils/tokens";

/** What the user chose. `system` follows the OS and keeps following it. */
export type ThemePreference = "light" | "dark" | "system";
/** What is actually on screen. Never `system`. */
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "snaptap-theme";

interface ThemeContextValue {
  preference: ThemePreference;
  /**
   * What is actually on screen. `light` wherever no themed shell is mounted
   * (marketing, auth, the public showcase), whatever the preference says —
   * antd and `usePalette()` read this, so their overlays and charts match the
   * page they sit on rather than a preference that page never applied.
   */
  resolved: ResolvedTheme;
  /** The preference resolved against the OS; what a themed shell applies. */
  preferred: ResolvedTheme;
  /** Internal: lets `useApplyTheme()` report that it is mounted. */
  registerApplier: () => () => void;
  setPreference: (next: ThemePreference) => void;
  /** Colours for the resolved theme, for JS-only consumers (recharts, antd). */
  palette: Palette;
  /** True once the stored preference has been read. */
  isReady: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const readStored = (): ThemePreference => {
  if (typeof window === "undefined") return "system";
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v === "light" || v === "dark" || v === "system" ? v : "system";
  } catch {
    // Safari in private mode throws on localStorage access rather than
    // returning null, so this has to be caught, not null-checked.
    return "system";
  }
};

const systemTheme = (): ResolvedTheme =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";

/**
 * Holds the theme preference. It does **not** apply it — `useApplyTheme()`
 * does, from inside the admin shell.
 *
 * The split matters: a few pages outside the shell still carry raw `slate-*`
 * literals that do not follow a theme, so a dark preference must not reach
 * them. Only screens migrated onto the semantic roles opt in.
 *
 * As of 2026-12-08 that is 11 literals in three places, all of them light by
 * intent: the docs code sample (styled like a terminal), the reactivate page,
 * and the drawer scrim in AdminShell, which should stay dark in either theme.
 * Count them with `grep -roE '\bslate-[0-9]+'` — a plain `slate-` search also
 * matches Tailwind's `translate-*` utilities and reports several times too
 * many, which is how earlier figures here got so large.
 */
export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  // Always start at the SSR value. Reading localStorage during the first
  // render would make the server and client markup disagree and React would
  // throw away the tree; the stored value is picked up in the effect below.
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const [system, setSystem] = useState<ResolvedTheme>("light");
  const [isReady, setIsReady] = useState(false);
  // A count, not a boolean: during a route change the outgoing shell's
  // cleanup and the incoming one's mount can interleave.
  const [appliers, setAppliers] = useState(0);

  useEffect(() => {
    setPreferenceState(readStored());
    setSystem(systemTheme());
    setIsReady(true);
  }, []);

  // Keep following the OS while the preference is `system`. The listener is
  // always attached: the user can switch to `system` at any time, and a
  // listener added only then would miss a change that already happened.
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) =>
      setSystem(e.matches ? "dark" : "light");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private mode — the choice holds for this tab and is not remembered.
    }
  }, []);

  const registerApplier = useCallback(() => {
    setAppliers((n) => n + 1);
    return () => setAppliers((n) => n - 1);
  }, []);

  const preferred: ResolvedTheme =
    preference === "system" ? system : preference;
  const resolved: ResolvedTheme = appliers > 0 ? preferred : "light";

  const value = useMemo(
    () => ({
      preference,
      resolved,
      preferred,
      registerApplier,
      setPreference,
      palette: PALETTES[resolved],
      isReady,
    }),
    [preference, resolved, preferred, registerApplier, setPreference, isReady],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
};

/** Just the colours, for recharts/antd/framer consumers. */
export const usePalette = (): Palette => useTheme().palette;

/**
 * Applies the resolved theme to <html> for as long as the calling component
 * is mounted, and removes it on unmount.
 *
 * On <html> rather than on a wrapper because antd portals its modals,
 * dropdowns, selects and toasts to <body> — outside any subtree a React
 * component owns. Scoping the attribute to the shell would leave every
 * overlay rendering in the opposite theme.
 *
 * `data-theme-ready` is set a frame later and gates the colour transition in
 * globals.css, so the first paint snaps to the right theme instead of
 * animating into it from white.
 */
export const useApplyTheme = () => {
  const { preferred: resolved, registerApplier } = useTheme();

  useEffect(() => registerApplier(), [registerApplier]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", resolved);
    // `color-scheme` is what themes the scrollbars, form control chrome and
    // the native autofill colour. Without it a dark page keeps white
    // scrollbars and a yellow autofill box.
    root.style.colorScheme = resolved;

    const raf = requestAnimationFrame(() =>
      root.setAttribute("data-theme-ready", ""),
    );

    return () => {
      cancelAnimationFrame(raf);
      root.removeAttribute("data-theme");
      root.removeAttribute("data-theme-ready");
      root.style.colorScheme = "";
    };
  }, [resolved]);
};
