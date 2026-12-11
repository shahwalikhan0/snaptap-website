# AI Coding Skill: Feature-Scoped Next.js & React Development

> Injected into an AI agent’s system prompt before generating code for a new feature.
> Focuses on **feature-level scoping** (colocation) to ensure readable, type-safe, and self-contained modules.

---

## 1. Objective & Scope

When tasked with writing code for a new feature, strictly adhere to the feature-scoped principles below. You are writing code for a **specific feature module**, not global configuration. All components, hooks, types, services, and state management specific to this feature must live inside the feature’s self-contained directory.

---

## 2. Directory Structure (Feature Colocation)

This project uses **Next.js App Router**. Feature directories live under `src/app/app/[feature-name]/` (route-based) rather than a separate `src/features/` folder. The App Router’s file-system routing requires `page.tsx` as the entry point.

Structure each feature directory using this layout:

```text
src/app/app/[feature-name]/
├── page.tsx                  # Main entry-point (default export, required by App Router)
├── components/               # Sub-components unique to this feature
│   ├── FeatureMainCard.tsx
│   └── FeatureActionButton.tsx
├── hooks/                    # Feature-specific custom hooks (UI logic, data fetching)
│   └── useFeatureData.ts
├── services/                 # Feature-specific API calls (NO inline axios/fetch in pages)
│   └── featureApi.ts
├── types.ts                  # Feature-specific TypeScript interfaces
└── index.ts                  # Barrel export — the public API gateway
```

### Shared vs. feature-specific

| Location | What belongs there |
|----------|-------------------|
| `src/app/app/types/` | Cross-feature types: `AdminDataType`, `BrandDataType`, `PlanType` |
| `src/app/hooks/` | Cross-feature hooks: `useAdminContext`, `AdminContext` |
| `src/app/utils/` | Cross-feature utilities: `api.ts` (axios instance), `generateQRCode.ts`, `motion.ts` (spring presets) |
| `src/app/app/components/ui/` | Design-system primitives: `Button`, `Input`, `Textarea`, `Select`, `Card`, `Badge` — see `DESIGN_SYSTEM.md` |
| `src/app/app/[feature]/types.ts` | Feature-specific types only |
| `src/app/app/[feature]/services/` | Feature-specific API calls only |

> **Before writing UI, read `DESIGN_SYSTEM.md`.** Use the `ui/` primitives and
> the `@theme` tokens (`rounded-brand`, `bg-snaptap-blue-dark`, `text-display`)
> rather than re-deriving a button, a form field, a shadow, or a hex literal.

### The Index Entry-Point Rule

The `index.ts` file acts as a strict gateway. Export only the main page component and types other features need:

```typescript
// src/app/app/[feature-name]/index.ts
export { default as FeaturePage } from "./page";
export type { FeatureFormValues } from "./types";
```

### Current features with this pattern

All features in the codebase now follow this structure:

| Feature | `services/` | `types` | `index.ts` | `components/` |
|---------|-------------|---------|------------|---------------|
| sign-up | `signupApi.ts` | `types.ts` | Yes | — |
| login | `loginApi.ts` | (in service) | Yes | — |
| forgot-password | `forgotPasswordApi.ts` | — | Yes | — |
| reset-password | `resetPasswordApi.ts` | — | Yes | — |
| reactivate | `reactivateApi.ts` | — | Yes | — |
| verify-email | `verifyEmailApi.ts` | — | Yes | — |
| inventory | `inventoryApi.ts` | `types.ts` | Yes | Yes |
| inventory/[id] | (shared) | (shared) | Yes | Yes |
| insights | `insightsApi.ts` | `types.ts` | Yes | Yes |
| pricing | `pricingApi.ts` | (shared `PlanType`) | Yes | Yes |
| subscription-page | `paymentApi.ts` | `types.ts` | Yes | Yes |
| manage-profile | `profileApi.ts` | `types.ts` | Yes | Yes |
| showcase | `showcaseApi.ts` | `types.ts` | Yes | Yes |
| home | — | — | Yes | Yes |
| product | — | — | Yes | Yes |
| docs | — | — | Yes | Yes |

---

## 3. Component Architecture & Principles

### Separation of Concerns (Container vs. Presentational)

1. **The Container (`page.tsx`):** Handles feature-level orchestration — calls service functions, manages state, coordinates layout.
2. **Presentational Components (`components/`):** Purely structural or visual. They receive typed data and event callbacks via `props`. They do not contain API calls or network side effects.

### Server Components vs. Client Components (Next.js App Router)

- **Default Status:** Treat components as React Server Components (RSC) by default.
- **Client Boundary:** Only inject `"use client"` at the lowest possible node where interactivity is mandatory (e.g., event listeners, `useState`, `useEffect`, form context, framer-motion animations).

---

## 4. Coding Cleanliness & Maintainability Rules

### TypeScript Rigor

- **Zero `any` tolerance.** Every component must have an explicitly defined `interface` or `type` block for its props. Never use `any`.
- **Error handling:** Use `catch (err: unknown)` with `axios.isAxiosError(err)` narrowing — never `catch (err: any)`.
- **Inferred Return Types:** Keep complex hooks explicitly typed for their return payloads.

```typescript
// Good: explicit prop types
interface FeatureMainCardProps {
  metrics: { totalScans: number; conversionRate: number };
  onActionClick: (id: string) => void;
}

export const FeatureMainCard = ({ metrics, onActionClick }: FeatureMainCardProps) => { ... }
```

```typescript
// Good: error handling pattern
import axios from "axios";

catch (err: unknown) {
  if (axios.isAxiosError(err)) {
    toast.error(err.response?.data?.message || err.message);
  } else {
    toast.error("An unexpected error occurred");
  }
}
```

### Service Layer Rules

- **All API calls go in `services/` files.** Page components import and call service functions. No raw `axios.post()` or `fetch()` in page or component files.
- **All endpoint paths come from `src/app/utils/endpoints.ts`.** Never hardcode a path string like `"/brand/login"` in a service file. Import `ENDPOINTS` and use `ENDPOINTS.BRAND_LOGIN` instead. When adding a new endpoint, add the constant to `endpoints.ts` first.
- **Two axios instances** in `src/app/utils/api.ts`:
  - `api` (default export) — authenticated, has token interceptor + auto-refresh. Use for any request that needs the logged-in user's token.
  - `publicApi` (named export) — unauthenticated, no interceptors. Use for signup, login, forgot-password, verify-email, pricing, and any other public endpoint.
- **Never import raw `axios`** in service files. Use `api` or `publicApi` — they already have `baseURL` configured.
- **Service functions return `response.data`**, not the full axios response. The page component handles UI concerns (toast, redirect).

### Money & Currency Rules

A brand is **billed in the currency of its country** (USD, EUR, SAR…), and visitors see plan prices for their country. All pricing happens on the server (currency multiplier, regional and per-brand discounts), so an amount arriving from the API is final — the UI formats it, it never converts. See `snaptap-server/CURRENCY_AND_LANGUAGE_PLAN.md`.

- **Every amount is formatted with the currency the API sent alongside it** (`plan.currency`, `quote.currency`, `invoice.currency`, `subscription.currency`). Never a constant, never one cached elsewhere — invoices before and after a country change are in different currencies.
- **Use `useMoney()`** (`src/app/hooks/useMoney.ts`), which binds the formatters in `src/app/utils/currency.ts` to the site language:
  - `money.currency(amount, code)` → `$1,234.56` / `SAR 200.00` — invoices, totals, billed amounts.
  - `money.price(amount, code)` → `$19` / `$19.50` — plan headline prices and product prices.
  - `money.rate(amount, code)` → `$0.015` — per-model-view rates, which are sub-cent.
  - `money.name(code)` → "Saudi riyal" in the current language.
- **Never write a currency symbol into JSX or a template string.** No `` `Rs. ${x}` ``, no `` `$${x}` ``.
- **Product prices are the brand's own**, labelled in `product_currency` (the list/detail/showcase responses send it as `currency`). They are never converted.
- **Never pick a currency for the visitor.** Pricing pages ask for a COUNTRY (`PricesFor` / `useVisitorCountry`, cookie `st_country`) and the server prices for it; a signed-in brand is priced as itself (the authenticated `api` client sends the token).
- **The country list comes only from `GET /country`** (`useCountries`, `CountrySelect`). There is no country constant in this repo; don't add one.
- **Never re-implement a pricing formula on the client.** The custom-plan price comes from `GET /package/quote` (`fetchCustomPlanQuote`). A client-side copy silently drifts from what the server actually charges — this exact bug existed in three places before it was consolidated.
- **Render rates from live plan data** (`plan.per_view_rate`), not from a hardcoded feature-list string, for the same reason.

### Language & RTL Rules

The site speaks **English (default) and Arabic** (Modern Standard Arabic). `next-intl`, no URL prefix: the language is the `NEXT_LOCALE` cookie (`src/i18n/request.ts`), set by `LanguageSwitcher` in the header.

- **No user-visible English literal in a component.** Put it in `src/messages/en/<area>.json` AND `src/messages/ar/<area>.json` (same keys) and read it with `useTranslations("<area>")` (client) or `getTranslations` (server). A missing Arabic key falls back to English.
- **Numbers inside a message are passed pre-formatted** (`t("views", { n: fmt.number(count) })`), never through ICU `#`. Arabic plurals use the CLDR categories (zero/one/two/few/many/other).
- **Dates and numbers through `useFormat()`**, money through `useMoney()` — both pin Arabic to the Gregorian calendar and Western digits. Don't display dayjs `.format()` output (always English) or bare `.toLocaleString()` (browser locale, not site locale).
- **Logical Tailwind classes only:** `ms-`/`me-`/`ps-`/`pe-`/`start-`/`end-`/`text-start`/`text-end`/`border-s`/`border-e`/`rounded-s`/`rounded-e`. Never `ml-`/`mr-`/`pl-`/`pr-`/`left-`/`right-`/`text-left`/`text-right` (exception: `left-1/2 -translate-x-1/2` centring, which is direction-neutral). Arrows and chevrons that mean "forward/back" get `rtl:-scale-x-100`. Slide-in panels need an `rtl:` translate.
- **Inputs whose content is always Latin** (email, password, URL, phone) get `dir="ltr"`.
- **Legal pages stay English** and say so in Arabic; they need a human legal translation before they are offered in Arabic.
- **jsPDF documents stay English** — its built-in fonts have no Arabic glyphs.

### URLs & Domain Rules

- **Never hardcode a public URL.** Import `SITE_URL`, `API_URL`, `SUPPORT_EMAIL`, or `absoluteUrl()` from `src/app/utils/site.ts`. These feed canonical tags, OG metadata, the sitemap, and robots.txt; a stray literal breaks SEO silently after a domain change.
- `src/proxy.ts` 308-redirects the retired `snaptap.pk` hosts to `gosnaptap.com`. It's a fallback behind the infra-level redirect — add new legacy hosts there, not new redirect logic elsewhere.

### UI & Design-System Rules

Full reference: **`DESIGN_SYSTEM.md`**. The short version:

- **Use the `ui/` primitives** — `Button`, `Input`, `Textarea`, `Select`, `SegmentedControl`, `Card`, `PageHeader`, `Badge`, `tileClasses`, `Alert`, `EmptyState`, `Spinner`/`SpinnerBlock`, `Skeleton`/`SkeletonList`, `Avatar` — from `@/app/app/components/ui` instead of hand-rolling a `<button>`, a pill row, a page title or a bordered `<div>`. Every field style lives in one place so controls can't drift apart. Check this list before you write a loading state or an empty state; both already exist.
- **Never write a brand hex literal, an arbitrary radius, or a generic Tailwind shadow.** Use the tokens: `rounded-control`/`rounded-brand`/`rounded-card`, `shadow-card`/`shadow-popover`/`shadow-overlay`, `text-display`. There are currently **zero** hex literals, `rounded-[…]` literals, `border-slate-*` and `shadow-sm/md/lg/xl/2xl` left in `src/`; a new one is a regression.
- **Colour is three layers — use the third.** Components write role utilities only: `bg-surface-page`, `bg-surface-card`, `bg-surface-inset`, `border-surface-line(-strong)`, `text-content`/`-muted`/`-subtle`/`-placeholder`, `bg-brand`/`text-brand-text`/`bg-brand-subtle`, and the `success`/`warning`/`danger`/`info` triples. **Never reference a `--c-*` primitive outside `globals.css`** — that is the layer that does not change between themes, so anything reaching it will be the wrong colour in dark. The legacy `snaptap-*` and `slate-*` utilities are the marketing pages' vocabulary; do not use them in a new signed-in screen.
- **For a colour that must be a JS string** (recharts `stroke`/`fill`, antd style props, framer-motion values), call `usePalette()` from `@/app/hooks/ThemeProvider`. Do **not** import the `BRAND`/`SURFACE` constants — they are `@deprecated` and hold the light values, so a chart built on them stays light-blue on a dark page.
- **Every new screen must be checked in both themes** before it is done. The traps are hardcoded `white`/`black` (use `surface-card` / `content`), `ring-white` on an avatar, and a status fill whose text colour did not move with it.
- **Shape:** anything pressable is `rounded-full` — buttons, badges, tabs, segmented thumbs, nav rows, thin progress bars. Surfaces take `rounded-card` (panels, modals) and the things inside them take `rounded-brand` or `rounded-control`; a nested surface must never share its parent's radius.
- **Elevation:** a shadow means "this floats". Cards are separated by `border-surface-line`, not by a drop shadow, and buttons carry no shadow at all. Only menus (`shadow-popover`) and modals/drawers (`shadow-overlay`) get a real one.
- **antd vs our primitives** — two rules decide it:
  1. A control inside an antd `<Form.Item>` **stays antd** — `Form.Item` clones its child to inject `value`/`onChange`/`ref` and owns the label and validation message.
  2. An antd `<Dropdown>`/`<Tooltip>` trigger **stays antd** — it injects a `ref`, and our `Button` is a `motion.button` without `forwardRef`.
  Everywhere else (standalone CTAs, page actions, modal footers, card actions), use the primitives.
- **Don't add `!important` overrides to antd.** It's themed from the tokens by `AntdProvider`; `type="primary"` gets you brand color. If a token is wrong, fix the theme, not the instance.
- **Merge classes with `cn()`** (`src/app/utils/cn.ts`) in any component accepting a `className` — plain `clsx` can't resolve conflicting Tailwind utilities, so the caller's override would win only by accident of stylesheet order.
- **Motion:** use the `SPRING_DEFAULT` / `SPRING_MOMENTUM` presets from `src/app/utils/motion.ts`. `MotionProvider` already makes all `motion.*` components honour `prefers-reduced-motion`; don't add per-component media queries.

### Adding a Signed-In Screen

Signed-in screens render inside the admin shell (`components/admin/AdminShell`),
not under the marketing navbar. To add one:

1. Add its route prefix to `ADMIN_ROUTE_PREFIXES` in
   `src/app/app/components/admin/adminNav.ts`.
2. Add it to `ADMIN_NAV_GROUPS` in the same file if it is a destination the
   user should be able to reach directly. The desktop rail and the mobile
   drawer both render that list, so a destination cannot exist in one and not
   the other.
3. Wrap the page in `<AdminPage>` (`components/admin/AdminPage.tsx`) and add
   **no** `min-h-screen`, **no** `bg-surface-page`, **no** `pt-24`/`pt-28`
   navbar offset and **no** gutter or `max-w-*` of your own — the shell and
   `AdminPage` own all of them, so every screen shares one left edge and one
   width. A form that reads better narrower caps its own block
   (`max-w-3xl`, left-aligned) inside it.

4. Render the title with `<PageHeader>` and **do not add your own `<h1>`** —
   it renders the page's only one, and a section heading repeating the same
   words is a duplicate heading to a screen reader. A section inside the page
   (a tab's panel) titles itself with an `h2` at `text-title font-semibold`,
   never a second large heading.
5. If the destination is a public route with its own chrome (like `/app/docs`),
   mark it `external: true` in `ADMIN_NAV_GROUPS`. It then opens in a new tab
   rather than navigating in place and dropping the shell.

Sub-navigation inside a screen is a **horizontal pill row under the page
title** — use `<SegmentedControl>` — never a second left rail; see
`subscription-component.tsx`. Active state is matched with `startsWith`, so a
detail route keeps its parent lit.

**Loading and empty states are primitives, not improvisations.** Reach for
`<SkeletonList>` whenever the shape of the result is already known (a row list,
a form, a card grid) so the page does not jump when data lands; `<Spinner>` is
only for the case where you genuinely cannot say what is coming. `<EmptyState>`
must say what to do next, not just that there is nothing.

The shell calls `useApplyTheme()` once, so a screen inside it needs no theme
setup at all — it only has to use role tokens.

### Static 3D Assets

`public/assets/models/shoe-model.glb` is the only 3D asset the website ships
itself (the hero on `/` and the panel on `/app/login` and `/app/sign-up` all
render it through `components/ModelViewer.tsx`). Customer models are never
served from here — they come from object storage via the API proxy.

**A GLB committed to this repo must go through the same optimizer a customer's
upload does.** It does not happen automatically: nothing in this repo runs the
pipeline, so a file dropped into `public/` ships exactly as exported. The shoe
sat at 7.47 MB for that reason until 2026-11-30; it is now 0.86 MB.

```bash
cd ../snaptap-model-service
npm run optimize:glb -- ../snaptap-website/public/assets/models/<file>.glb \
  --out=../snaptap-website/public/assets/models/<file>.glb
```

Add `--drop-variants` when the model carries `KHR_materials_variants` and the
viewer has no switcher — `<model-viewer>` without a `variant-name` attribute
downloads every variant's textures and renders one. See
`../snaptap-model-service/CLAUDE.md`.

Output is Draco-compressed, so any consumer needs a Draco-capable loader.
`<model-viewer>` loads its own decoder; nothing else here reads GLBs.

### Marketing Illustrations

The home and product pages illustrate themselves with **SVG scenes built in
this repo**, not photographs. They live in
`src/app/app/components/visuals/` — shared, because both `home/` and
`product/` consume them:

| File | Exports | Aspect |
|---|---|---|
| `primitives.tsx` | `C` (palette), `Scene`, `Phone`, `ArCorners`, `ContactShadow`, `QrCode`, `Chair` | — |
| `SliderScenes.tsx` | `ScanVisual`, `TapVisual`, `ExperienceVisual` (home page steps; `ScanVisual` also on the product page's Capture) | 4:3, dark (`#020d14`) |
| `CardScenes.tsx` | `ShowcaseVisual` (product page, Share), `MenuVisual`, `BusinessVisual` (2:1), `RoomVisual` (4:3) | light |

Rules, each one learned from a defect:

- **Draw the same object the copy names, in the same geometry everywhere.** A
  phone screen showing different shapes from the scene around it reads as an
  unrelated object. `Chair` takes `variant="wire"` for exactly this.
- **No text inside a picture.** It cannot be translated, selected, searched or
  read aloud, and it does not scale with the type ramp. Labels belong in the
  DOM beside the scene. (Depicted UI chrome, like a browser bar, is the one
  exception — they are UI being depicted, not prose.)
- **Match the slot's aspect to the scene's `viewBox`.** `Scene` uses
  `preserveAspectRatio="xMidYMid slice"`, which crops like `object-cover`; a
  2:1 scene in a 4:3 slot loses ~9% off each side. The product-page use-case
  slot is `aspect-[2/1]` for this reason.
- **Never call `Math.random()`.** These render on the server; a different value
  on the client is a hydration mismatch. `QrCode` and the depth lattices use
  fixed hashes.
- **No dark gradient scrim over an illustration.** That pattern exists to float
  white text over a photo. Over a light SVG it only muddies it — give the
  caption its own pill fill instead.

A photograph is still allowed where a real product has to be shown, but it is
no longer the default for a conceptual panel.

### Readability & Structure

- **Named Exports:** Prefer `export const MyComponent = ...` for sub-components. Use `default export` only for `page.tsx` files (required by App Router).
- **Destructured Props:** Destructure props directly in the function signature.
- **CSS Class Organization:** Group Tailwind utilities logically: Layout → Sizing/Spacing → Typography → Visuals/Interactivity.

---

## 5. State & Data Fetching Principles

### UI State Locality

Keep state as local as possible. The only global context is `AdminProvider` (auth state) — do not add new global contexts unless multiple independent features depend on the same synchronized state.

### Network State & Caching

- For Next.js Server Components, handle server data fetching directly inline using async/await.
- For interactive client data mutations, call service functions from `useEffect` or event handlers. Keep loading, error, and validation states local to the page component.

---

## 6. Execution Instructions for AI Agent

Before outputting any block of code for the requested feature, verify your plan against this checklist:

1. Did I put files inside a self-contained feature directory under `src/app/app/[feature-name]/`?
2. Are API calls in a `services/` file, not inline in the page component?
3. Do all endpoint paths come from `ENDPOINTS` in `src/app/utils/endpoints.ts` (no hardcoded strings)?
4. Am I using `publicApi` for unauthenticated calls and `api` for authenticated calls (never raw `axios`)?
5. Does the feature have an `index.ts` barrel export?
6. Are all TypeScript interfaces explicitly declared — zero `any` usage?
7. Do all `catch` blocks use `err: unknown` with proper type narrowing?
8. Are all components with hooks/interactivity marked `"use client"`?
9. Are sub-components in `components/` purely presentational (no API calls)?
10. Is my component layout correctly partitioned between Server data-handling and Client interaction?
11. Am I using the `ui/` primitives rather than a hand-rolled button/field/card, and `cn()` for any `className` merge?
12. Are there zero brand hex literals, zero `rounded-[…]`/`rounded-lg`-style radii, zero `border-slate-*` and zero `shadow-sm/md/lg/xl/2xl` in my diff (tokens only), and zero new `!important` overrides on antd?
13. Is every pressable thing in my diff a pill, and is every card separated by a border rather than a shadow?
14. If my diff adds a GLB to `public/`, has it been through `npm run optimize:glb` in the model-service repo?

_Proceed to generate the feature code following this structural guideline._
