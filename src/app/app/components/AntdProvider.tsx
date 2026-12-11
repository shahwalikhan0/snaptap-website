"use client";

import React from "react";
import { ConfigProvider, theme as antdTheme } from "antd";
import { useLocale } from "next-intl";
import arEG from "antd/locale/ar_EG";
import enUS from "antd/locale/en_US";
import { dirOf } from "@/i18n/config";
// Every icon the site uses, registered up front: no runtime fetches from the
// Iconify API. (AntdProvider wraps every page, so this loads everywhere.)
import "@/app/icons/offlineIcons";
import { useTheme } from "@/app/hooks/ThemeProvider";
import { RADIUS_CONTROL, RADIUS_CARD, FONT_SANS } from "@/app/utils/tokens";

/**
 * Themes antd from the design tokens.
 *
 * antd is the widget kit for anything the `ui/` primitives don't cover (Form,
 * Modal, Table, Slider, Upload, Dropdown, DatePicker). Before this provider
 * existed antd rendered with its stock blue and 8px radius, so every usage
 * fought it with per-instance `!important` overrides. Setting the theme once
 * here makes antd match the brand natively.
 *
 * ── Dark mode ──
 * antd computes its entire palette from an algorithm plus a seed, so it
 * cannot read our CSS variables — it has to be handed the resolved values.
 * That is why this subscribes to the theme rather than importing constants:
 * 12 Modals, the billing Table and every Form live here, and they would all
 * stay light otherwise.
 *
 * Deliberately NOT set: controlHeight / sizing tokens. Changing antd's
 * control heights globally would shift existing layouts on every form page,
 * which is a visual regression rather than a token fix.
 */
export const AntdProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { resolved, palette } = useTheme();
  const isDark = resolved === "dark";
  // antd's own strings (Table "No data", DatePicker, Pagination) and its
  // layout direction follow the site language. antd ships one Arabic locale,
  // ar_EG, which is MSA text.
  const locale = useLocale();

  return (
    <ConfigProvider
      direction={dirOf(locale)}
      locale={locale === "ar" ? arEG : enUS}
      theme={{
        algorithm: isDark
          ? antdTheme.darkAlgorithm
          : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: palette.brand,
          colorInfo: palette.brand,
          colorLink: palette.brandText,
          colorLinkHover: palette.brandHover,
          colorSuccess: palette.success,
          colorWarning: palette.warning,
          colorError: palette.danger,

          colorText: palette.content,
          colorTextSecondary: palette.contentMuted,
          colorTextTertiary: palette.contentSubtle,
          // antd derives this from colorTextQuaternary, which lands too faint
          // in both themes. Pinning it keeps an antd Select's placeholder the
          // same weight as our own Input's.
          colorTextPlaceholder: palette.contentPlaceholder,
          colorBgBase: palette.card,
          colorBgContainer: palette.card,
          colorBgElevated: palette.card,
          colorBgLayout: palette.canvas,
          colorBorder: palette.lineStrong,
          colorBorderSecondary: palette.line,

          borderRadius: RADIUS_CONTROL,
          fontFamily: FONT_SANS,

          // Fields match ui/Input (see fieldStyles.ts): 40px tall, 44 for
          // `size="large"`, and focus as a brand border with a soft 4px halo
          // at 15% — antd's default is a 2px halo at a stronger tint.
          controlHeight: 40,
          controlHeightLG: 44,
          controlOutlineWidth: 4,
          controlOutline: `${palette.brand}26`,
          colorErrorOutline: `${palette.danger}26`,
          colorWarningOutline: `${palette.warning}26`,
        },
        components: {
          // antd uses borderRadiusLG for these larger surfaces, so they need
          // it explicitly — `borderRadius` above only covers the base scale.
          Modal: { borderRadiusLG: RADIUS_CARD },
          Card: { borderRadiusLG: RADIUS_CARD },
          // Buttons are pills app-wide, matching ui/Button. antd has no token
          // for "fully round", so it gets a radius larger than any control
          // height, which rounds to the same thing.
          Button: {
            primaryShadow: "none",
            borderRadius: 999,
            borderRadiusLG: 999,
            borderRadiusSM: 999,
          },
          Input: { hoverBorderColor: palette.contentSubtle, activeBorderColor: palette.brand },
          InputNumber: { hoverBorderColor: palette.contentSubtle, activeBorderColor: palette.brand },
          Select: { hoverBorderColor: palette.contentSubtle, activeBorderColor: palette.brand },
          Table: {
            headerBg: palette.inset,
            headerColor: palette.contentMuted,
            borderColor: palette.line,
            rowHoverBg: palette.inset,
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
};
