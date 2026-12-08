import {
  toast as base,
  type Id,
  type ToastContent,
  type ToastOptions,
} from "react-toastify";

/**
 * The app's `toast`. Same API as react-toastify's; import it from here.
 *
 * What it adds is a default per kind, because one 3-second timer for
 * everything was wrong at both ends: "Saved" doesn't need 3 seconds and
 * "Could not confirm your card with Safepay. Please try again." can't be read
 * in it.
 *
 *   kind     stays   announced as
 *   success  4 s     role="status" (polite: waits for the screen reader)
 *   info     5 s     role="status"
 *   warning  7 s     role="alert"  (interrupts: something needs attention)
 *   error    8 s     role="alert"
 *
 * Red Hat's design system clears timed toasts after about 8 s, Carbon's after
 * at least 5 s; the UK Home Office and Red Hat both keep `alert` for what is
 * time-sensitive and use `status` for the rest. Every toast also pauses
 * while hovered or focused and has a close button, so the timer is a ceiling,
 * not a race (WCAG 2.2.1).
 *
 * A call that passes its own `autoClose` or `role` keeps it.
 */
type Defaults = Pick<ToastOptions, "autoClose" | "role">;
type Show = <TData = unknown>(
  content: ToastContent<TData>,
  options?: ToastOptions<TData>,
) => Id;

const withDefaults =
  (show: Show, defaults: Defaults): Show =>
  (content, options) =>
    show(content, { ...defaults, ...options });

const warning = withDefaults(base.warning, { autoClose: 7000, role: "alert" });

export const toast = Object.assign(
  ((content, options) => base(content, options)) as typeof base,
  base,
  {
    success: withDefaults(base.success, { autoClose: 4000, role: "status" }),
    info: withDefaults(base.info, { autoClose: 5000, role: "status" }),
    warning,
    warn: warning,
    error: withDefaults(base.error, { autoClose: 8000, role: "alert" }),
  },
);
