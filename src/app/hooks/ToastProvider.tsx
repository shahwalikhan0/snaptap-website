"use client";

import React from "react";
import {
  ToastContainer,
  cssTransition,
  type CloseButtonProps,
  type IconProps,
} from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

/**
 * One toast container for the whole app. Call `toast` from
 * `@/app/utils/toast` (it sets how long each kind stays) and it renders here.
 *
 * The look lives in globals.css under "Toasts": a card on the theme's own
 * surface with a tinted icon, so it follows dark mode in the admin and stays
 * light on the marketing pages, like everything else. It used to be the
 * library's stock white box: generic sans-serif, its own off-palette colours,
 * white in dark mode, a bounce-in, and edge-to-edge with square corners on
 * phones.
 *
 * bottom-right, not top-center: a toast shouldn't cover the page title or the
 * form the user is looking at.
 */

/* Glyphs are inline SVG, not iconify: iconify fetches icons over the
   network, and "Server unreachable. Check your connection." is exactly the
   toast that has to render with no network. */
const GLYPHS: Record<string, { chip: string; path: React.ReactNode }> = {
  success: {
    chip: "bg-success-subtle text-success ring-success-line",
    path: <path d="M5.5 12.5l4.5 4.5 8.5-9.5" />,
  },
  error: {
    chip: "bg-danger-subtle text-danger ring-danger-line",
    path: <path d="M7 7l10 10M17 7L7 17" />,
  },
  warning: {
    chip: "bg-warning-subtle text-warning ring-warning-line",
    path: (
      <>
        <path d="M12 5.5v8" />
        <circle cx="12" cy="18.25" r="1.1" fill="currentColor" stroke="none" />
      </>
    ),
  },
  info: {
    chip: "bg-info-subtle text-info ring-info-line",
    path: (
      <>
        <path d="M12 10.5v8" />
        <circle cx="12" cy="5.75" r="1.1" fill="currentColor" stroke="none" />
      </>
    ),
  },
};

const ToastIcon = ({ type }: IconProps) => {
  const glyph = GLYPHS[type];
  if (!glyph) return null;
  return (
    <span className={`flex size-8 items-center justify-center rounded-full ring-1 ring-inset ${glyph.chip}`}>
      <svg
        viewBox="0 0 24 24"
        width={16}
        height={16}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {glyph.path}
      </svg>
    </span>
  );
};

const ToastClose = ({ closeToast }: CloseButtonProps) => (
  <button type="button" aria-label="Dismiss" onClick={closeToast} className="toast-close">
    <svg
      viewBox="0 0 24 24"
      width={16}
      height={16}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M7 7l10 10M17 7L7 17" />
    </svg>
  </button>
);

/* A short rise and fade (keyframes in globals.css), not the library's
   bounce. Reduced motion keeps the fade and drops the movement. */
const Rise = cssTransition({ enter: "toast-in", exit: "toast-out", appendPosition: false });

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <>
    {children}
    <ToastContainer
      position="bottom-right"
      autoClose={5000}
      hideProgressBar
      newestOnTop
      limit={3}
      transition={Rise}
      icon={ToastIcon}
      closeButton={ToastClose}
    />
  </>
);
