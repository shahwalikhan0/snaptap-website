import type { Locale } from "./config";

/**
 * Messages are split into one file per area (src/messages/<locale>/<area>.json),
 * each a top-level namespace, so separate parts of the site can be translated
 * without editing one huge file.
 *
 * To add an area: create en/<area>.json and ar/<area>.json and list it here.
 */
export const NAMESPACES = [
  "common",
  "nav",
  "home",
  "product",
  "pricing",
  "auth",
  "dashboard",
  "inventory",
  "insights",
  "profile",
  "billing",
  "showcase",
  "docs",
] as const;

type Messages = Record<string, unknown>;

const isObject = (v: unknown): v is Messages =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Deep merge: `over` wins, `base` fills whatever `over` lacks. */
function merge(base: Messages, over: Messages): Messages {
  const out: Messages = { ...base };
  for (const [k, v] of Object.entries(over)) {
    out[k] = isObject(v) && isObject(base[k]) ? merge(base[k] as Messages, v) : v;
  }
  return out;
}

async function loadLocale(locale: Locale): Promise<Messages> {
  const entries = await Promise.all(
    NAMESPACES.map(async (ns) => {
      try {
        const mod = await import(`../messages/${locale}/${ns}.json`);
        return [ns, mod.default] as const;
      } catch {
        return [ns, {}] as const;
      }
    }),
  );
  return Object.fromEntries(entries);
}

/** The locale's messages with English underneath, so a missing key is English. */
export async function loadMessages(locale: Locale): Promise<Messages> {
  const en = await loadLocale("en");
  return locale === "en" ? en : merge(en, await loadLocale(locale));
}
