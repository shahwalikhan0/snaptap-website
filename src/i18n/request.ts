import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "./config";
import { loadMessages } from "./messages";

/**
 * The active language: the visitor's saved choice, else English. No
 * Accept-Language sniffing on purpose — English is the product default, and
 * a visitor switches with the header control.
 */
export default getRequestConfig(async () => {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = isLocale(saved) ? saved : DEFAULT_LOCALE;
  return {
    locale,
    messages: await loadMessages(locale),
    // Missing Arabic strings fall back to English rather than showing a key.
    onError: () => {},
    getMessageFallback: ({ key, namespace }) =>
      `${namespace ? `${namespace}.` : ""}${key}`,
  };
});
