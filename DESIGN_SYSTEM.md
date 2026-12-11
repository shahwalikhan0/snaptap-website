# SnapTap Website — Design System

Design tokens and reusable UI primitives. Read this before adding UI; it exists
so a new page doesn't reinvent a button, a form field, or a shadow.

Companion docs: `IMPLEMENT_FEATURE.md` (feature/folder conventions),
`SIGN_UP.md` (signup flows).

---

## 1. Where things live

| Path | What |
|---|---|
| `src/app/globals.css` | **The token source.** Tailwind v4 `@theme` block — there is no `tailwind.config.js` |
| `src/app/utils/tokens.ts` | JS mirror of the tokens, for consumers that can't use a CSS class |
| `src/app/app/components/ui/` | Primitives: Button, Input, Textarea, Select, Card, Badge |
| `src/app/app/components/ui/index.ts` | Barrel — **import from here**, not the individual files |
| `src/app/utils/cn.ts` | `cn()` — clsx + tailwind-merge, used by every primitive |
| `src/app/utils/motion.ts` | Shared spring/transition presets for `framer-motion` |
| `src/app/hooks/MotionProvider.tsx` | App-wide `MotionConfig reducedMotion="user"` |
| `src/app/app/components/AntdProvider.tsx` | Themes antd from the same tokens |
| `src/app/app/components/visuals/` | SVG marketing illustrations (home + product) |
| `src/app/app/components/marketing/` | Marketing page frame shared by home and product: `SectionHeading`, `pageContainer`, `ClosingCtaSection` |
| `src/app/app/components/admin/` | The signed-in app shell: rail, drawer, nav model |

`src/app/app/components/` holds cross-feature *feature* components (navbar,
footer, ModelViewer, the two providers). `ui/` is strictly presentational
primitives with no API calls and no feature knowledge.

---

## 2. Two UI layers, one visual language

This app deliberately runs **two** layers, and the split matters:

| Layer | Use for | Why |
|---|---|---|
| **`ui/` primitives** | Buttons, text inputs, textareas, selects, cards, badges | Owned by us, token-driven, spring press feedback, no `!important` |
| **antd** | `Form`, `Modal`, `Table`, `Slider`, `InputNumber`, `Upload`, `Dropdown`, `Tag`, `Tooltip`, `Result` | Complex, stateful widgets we have no business re-implementing |

**antd is themed from the same tokens** by `AntdProvider` (`colorPrimary`,
`borderRadius`, `fontFamily`), so both layers render the same brand without
per-instance overrides. Before that provider existed, every antd usage fought
antd's stock blue and 8px radius with `!bg-[#007cae]` / `!rounded-[6px]` — that
whole category of hack is now gone.

MUI (`@mui/material` + `@emotion/*`) was **removed**: it was installed but never
imported anywhere in `src/`, and antd already fills that role. The remaining
`@emotion/*` packages in the lockfile are transitive deps of antd's
`@ant-design/cssinjs` and framer-motion, not leftovers.

### Two rules that decide the layer for you

1. **A control inside an antd `<Form.Item>` stays antd.** `Form.Item` clones its
   child to inject `value`/`onChange`/`ref` and owns the label and validation
   message. Dropping our `Input` in there would double the label and break
   validation wiring.
2. **A control used as an antd `<Dropdown>`/`<Tooltip>` trigger stays antd.**
   Those inject a `ref` into the child, and our `Button` is a `motion.button`
   without `forwardRef`.

Everywhere else — standalone CTAs, page actions, modal footers, card actions —
use the `ui/` primitives.

---

## 3. Tokens

Tailwind v4 is CSS-first: every custom property in the `@theme` block of
`globals.css` generates real utilities, autocompleted by the Tailwind
IntelliSense extension exactly like built-ins.

### Color — three layers

Colour is the one token family that is **not** a flat list, because it has to
answer two different questions at once: *what shade is this* and *what is this
for*. Keeping those in one list is what makes a theme impossible to add later.

```
LAYER 1  --c-*   primitives   raw palette, theme-INVARIANT  (--c-primary-600: #00729f)
LAYER 2  --s-*   roles        what it is FOR, redefined per theme  (--s-brand: var(--c-primary-600))
LAYER 3  @theme inline        maps roles onto utilities  (--color-brand: var(--s-brand))
```

**Nothing outside `globals.css` may reference a `--c-*` primitive.** A component
that reaches past the role layer to a raw shade is a component that will be the
wrong colour in the other theme, and you will not find out until someone flips
the switch. Components use layer 3 only: `bg-surface-card`, `text-content-muted`,
`border-surface-line`.

**`@theme inline` — the `inline` keyword is load-bearing.** Without it Tailwind
resolves each `--color-*` to a literal at build time and bakes it into the
compiled CSS; the `.dark` redefinition of `--s-*` then has nothing left to
reach, and the theme switch silently does nothing. With `inline`, the generated
utility keeps the `var()` chain intact, so re-pointing a role at runtime
re-paints everything that uses it. This is the single easiest thing to break
here.

#### The roles

| Group | Roles | Use for |
|---|---|---|
| Surface | `surface-page`, `surface-card`, `surface-card-hover`, `surface-inset` | page canvas, cards, hover fill, recessed fills (fields, wells) |
| Line | `surface-line`, `surface-line-strong` | hairline; the same line where it carries weight |
| Text | `content`, `content-muted`, `content-subtle`, `content-disabled`, `content-placeholder`, `content-on-brand` | read it / supporting / metadata / disabled / field hints / text on a brand fill |
| Brand | `brand`, `brand-hover`, `brand-pressed`, `brand-subtle`, `brand-subtle-hover`, `brand-text`, `brand-line` | primary fill + its states; `-subtle` tints an active nav pill; `-text` is brand-coloured *text* |
| Status | `success` / `warning` / `danger` / `info`, each with `-subtle`, `-text`, `-line` | solid dot or fill / tinted background / text on that tint / its border |

`brand` and `brand-text` are different roles, not two uses of one colour: a
solid fill needs enough weight to carry white text, brand-coloured text needs
enough contrast against a pale tint. One value cannot do both.

#### UI blue vs. logo blue

The logo and marketing accents stay `#00a8de`. The **interface** primary is one
step deeper, `--c-primary-600: #00729f`, because `#00a8de` on white is 2.3:1 —
below AA for a button label, so every primary button was already being painted
a darker blue inline. Deepening the UI ramp made that official rather than
ad hoc. The accent ramp (`--c-accent-*`) keeps the logo value for marketing
surfaces, where it is a large fill rather than a text background.

#### The legacy `snaptap-*` utilities

`bg-snaptap-blue-dark` and friends still exist and still work; they are the
marketing pages' vocabulary and are **theme-invariant on purpose** — the public
site is light-only. Admin screens use the role tokens. Do not use
`snaptap-*` in a new signed-in screen and do not use role tokens to re-theme a
marketing page until that migration is scheduled.

**No hex literals in `src/`.** `bg-brand`, never `bg-[#00729f]`. Opacity
modifiers work as usual (`bg-brand/20`).

### Radius

Three steps, picked by **what the element is**, not by how big it looks.

| Token | Utility | Value | Use for |
|---|---|---|---|
| `--radius-control` | `rounded-control` | 10px | inputs, selects, textareas, dashed dropzones |
| `--radius-brand` | `rounded-brand` | 12px | the default; tiles, thumbnails, icon chips, alerts |
| `--radius-card` | `rounded-card` | 16px | cards, panels, modals, popovers, table shells |
| — | `rounded-full` | ∞ | **buttons, badges, tabs, nav pills, thin bars** |

Two rules that matter more than the numbers:

- **Anything pressable is a pill.** Every button, tab, segmented-control thumb
  and nav row is `rounded-full` at every size. A capsule is the clearest signal
  that an element is pressable rather than a container, and it is what separates
  a current UI from a 2018 one. A segmented control's track takes the same shape
  as its thumb, or the gutter reads as a rendering bug at the corners.
- **A nested surface never shares its parent's radius.** A `rounded-control`
  input inside a `rounded-card` panel is correct; the same value on both is the
  single loudest "dated" tell.

A bar shorter than twice the radius (`h-2` and friends) cannot render the corner
it asks for — thin bars are always `rounded-full`.

`--radius-brand` was 6px, written inline as `rounded-[6px]` ~310 times before
the token existed. Because every one of those was migrated, the whole app
re-shapes when that single number moves — which is the entire point of the
token, and how the 6px → 12px change shipped as one line instead of 285 edits.

### Elevation

A shadow now means exactly one thing: **this surface is floating above the
page.** A card that merely sits on the page is defined by its border.

| Utility | Use for |
|---|---|
| `shadow-card` | a whisper, so a white card isn't pasted flat onto the page |
| `shadow-card-hover` | the hover partner for `shadow-card` |
| `shadow-popover` | dropdowns, menus, the floating navbar |
| `shadow-overlay` | modals and drawers — the only genuinely heavy shadow |

The previous scale was five rungs of generic Tailwind drop shadow
(`shadow-sm` … `shadow-2xl`, 87 uses) plus *tinted* glows under buttons
(`shadow-lg shadow-snaptap-blue-dark/20`). That is what made every surface look
like it was hovering a centimetre off the page. **Do not reintroduce
`shadow-sm`/`md`/`lg`/`xl`/`2xl`** — reach for a border first and one of the
four tokens above only if the thing genuinely floats.

Buttons carry no shadow at all. Separation comes from the fill, feedback from
the color transition.

### Borders

`border-surface-line` is the hairline; `border-surface-line-strong` is the same
line where it has to carry more weight (form fields, the primary panel on a
screen, hover states). Both are neutral greys rather than slate — with the brand
blue in play, a blue-tinted border reads as a faint tint rather than a rule.

Since shadows no longer separate surfaces, **the border is doing that job**, so
`bg-surface-card` without a border is almost always a mistake.

### Typography

Tracking is **size-specific** and leading tightens as size grows: large display
text needs *negative* tracking because letters read too far apart as they scale
up, while body text sits near `0`. A single fixed `letter-spacing` is wrong
somewhere. `clamp()` scales fluidly instead of jumping at breakpoints, and rem
units mean the user's browser text-size setting still applies.

| Utility | Size | Leading | Tracking |
|---|---|---|---|
| `text-display` | `clamp(2rem, 1.2rem + 4vw, 3.75rem)` | `1.05` | `-0.02em` |
| `text-heading` | `clamp(1.5rem, 1.1rem + 2vw, 2.5rem)` | `1.15` | `-0.01em` |
| `text-title` | `clamp(1.125rem, 1rem + 0.6vw, 1.5rem)` | `1.25` | `-0.005em` |

Each bundles size + leading + tracking, so `className="text-display font-bold"`
is all a hero headline needs — no `text-3xl sm:text-4xl md:text-5xl lg:text-6xl`
ladder. Per-instance `leading-*`/`tracking-*` still override the token defaults.

Body text uses `--font-sans` (`font-sans`), an Apple-first system stack — the
platform font already ships optical sizing and legibility tuning.

### The JS mirror — `src/app/utils/tokens.ts`

Some consumers cannot take a CSS class: recharts (`stroke`, `fill`,
`stopColor`), antd's theme algorithm, `framer-motion` animatable values. For
those, and **only** those, read the palette.

Because the values now differ per theme, a JS consumer must read the palette as
a **hook**, not as an imported constant — a constant captures one theme forever:

```tsx
import { usePalette } from "@/app/hooks/ThemeProvider";

const palette = usePalette();
<Area stroke={palette.brand} fill="url(#grad)" />
<CartesianGrid stroke={palette.line} />
```

`tokens.ts` exports the `Palette` type and the `LIGHT` / `DARK` objects that
back the hook. The old `BRAND` / `SURFACE` constants are still exported and
marked `@deprecated`: they hold the light values, so they are correct on
marketing pages and wrong anywhere a theme can change.

Keep `tokens.ts` in sync with `globals.css` by hand — both lists are short and
change rarely, so a comment beats a codegen step. The hex literals in
`tokens.ts` are the one place in `src/` where raw colour values are allowed.

---

## 3b. Dark mode

Dark mode is a **second set of role values**, not a filter. `data-theme="dark"`
on `<html>` re-points every `--s-*`; nothing else in the app knows it happened.

### Why `<html>` and not a React wrapper

antd portals modals, dropdowns, tooltips and toasts to `<body>` — outside any
React subtree. A `.dark` class on a provider `<div>` reaches the page and
misses every overlay, which is how you end up with a white modal on a dark app.
The attribute goes on the document element, which is an ancestor of `<body>`
and therefore of the portals too.

### Using it

```tsx
const { preference, resolved, setPreference } = useTheme();  // light | dark | system
const palette = usePalette();                                 // resolved values, for JS consumers
useApplyTheme();                                              // once, in AdminShell — writes the attribute
```

`resolved` is what is **on screen**, not what the user prefers: it is `light`
on every page that does not mount `useApplyTheme()` (marketing, auth, the public
showcase), and the preference only while a themed shell is mounted. antd and
`usePalette()` both read it. Before this split they read the preference, so a
visitor whose OS was dark got dark antd modals and inputs on light public pages
— a white page with a black share dialog whose heading had vanished.
`preferred` is the preference resolved against the OS; only `useApplyTheme()`
uses it.

`preference` is three-way (`light` / `dark` / `system`), not a boolean. A binary
toggle makes "follow the OS" unreachable the moment the user touches it once;
with three states, `system` stays a destination and keeps tracking the OS after
it is chosen.

### What dark is not

- **Not light inverted.** The canvas is *darker* than the cards
  (`neutral-950` page, `neutral-900` card), so "lighter means closer to you"
  still holds — in light, the card is the lighter one too. Inverting the ramp
  instead puts the page in front of the cards.
- **`content` is `neutral-50`, never `#fff`.** Pure white on a near-black
  surface glares and haloes at body sizes.
- **Shadows change colour, not just alpha.** In light the shadow is a slate
  tint at 4–16%; in dark it is pure black at 24–64%, because a tinted shadow on
  a dark surface reads as a smudge. Both are `--s-shadow` + four alpha steps.
- **Status `-text` flips to a light step.** This is the trap. Keeping
  `success-text` at a 700 weight over a `success-subtle` that became a 950 fill
  gives ~2:1 — the fill went dark but the text did not follow. In dark, every
  `-text` role is a 200/300 step. Checked values:

  | Pair | Light | Dark |
  |---|---|---|
  | `danger-text` on `danger-subtle` | 5.9:1 | 11.0:1 |
  | `success-text` on `success-subtle` | 5.2:1 | 11.5:1 |
  | `warning-text` on `warning-subtle` | 4.8:1 | 11.6:1 |
  | `brand-text` on `brand-subtle` | 7.0:1 | 7.8:1 |
  | `content-muted` on `surface-card` | 6.2:1 | 6.6:1 |

- **`color-scheme` is set alongside the attribute.** It is what themes the
  scrollbars, the date-picker chrome and Chrome's autofill yellow — none of
  which any amount of CSS on your own elements can reach.

### Adding a colour

If a new screen needs a colour that is not a role, the answer is almost never a
new primitive. In order: use an existing role; if none fits, add a **role** and
give it a value in *both* theme blocks; only add a `--c-*` primitive if no step
on an existing ramp works. A role added to one block and forgotten in the other
falls back to the light value and looks like a rendering bug.

---

## 4. Primitives

```tsx
import {
  Button, Input, Textarea, Select, SegmentedControl, // controls
  Card, PageHeader, tileClasses,               // surfaces
  Badge, Alert, EmptyState, Spinner, Skeleton, // feedback & status
  Avatar,                                      // media
} from "@/app/app/components/ui";
```

### `cn()` — why `className` is safe to pass

Every primitive merges classes with `cn()` (clsx + **tailwind-merge**). Without
tailwind-merge, two utilities targeting the same property have identical
specificity, so the winner depends on their order in the generated stylesheet,
not the order you passed them — making
`<Button variant="secondary" className="text-red-600" />` silently unreliable.
`cn()` drops the losing class, so a caller's `className` always wins. Use `cn()`
in any new primitive that accepts `className`.

### Button

```tsx
<Button onClick={…}>Start as Seller</Button>
<Button variant="secondary" size="md" loading={saving} fullWidth>Save</Button>
<Button variant="ghost" size="sm"><Icon icon="mdi:download" />Invoice</Button>
```

| Prop | Values | Default |
|---|---|---|
| `variant` | `primary` \| `secondary` \| `ghost` \| `danger` | `primary` |
| `size` | `sm` \| `md` \| `lg` | `lg` |
| `loading` | spinner + disabled + `aria-busy` | `false` |
| `fullWidth` | | `false` |

Accepts all `framer-motion` button props. Icons go in `children` (there is no
`icon` prop — that's the antd API). Press feedback fires on **pointer-down**
(`whileTap`), not release, and settles with a critically damped spring, so it
stays interruptible if pressed again mid-settle. Includes a `focus-visible` ring.

**Navigating? Use `ButtonLink`.** Same variants, sizes and focus ring, rendered
as a Next `<Link>`, so it opens in a new tab, prefetches, and is a link to a
screen reader and a crawler. A `<Button onClick={() => router.push(…)}>` is
none of those.

```tsx
<ButtonLink href="/app/sign-up">Start free trial</ButtonLink>
<ButtonLink href="/app/pricing" variant="secondary">See pricing</ButtonLink>
```

For an outline-destructive button (antd's `danger` without `type="primary"`),
use `variant="secondary"` + `className="border-red-300 text-red-600 hover:bg-red-50"`
— `cn()` makes that override reliable.

### Input / Textarea / Select

All three render label, control, and error/hint through one shared style
(`fieldStyles.ts`), so they can't visually drift apart.

```tsx
<Input label="Your Email" type="email" name="email" required
       value={v} onChange={h} placeholder="john@example.com" error={errors.email} />

<Textarea label="Message" name="message" rows={5} value={v} onChange={h} />

<Select label="Subject" name="subject" value={v} onChange={h}
        placeholder="Select a topic" options={SUBJECTS} />
```

Shared props: `label`, `error`, `hint`, plus all native attributes.

- `id` is generated with `useId` and wired to `htmlFor` automatically — don't pass one.
- `error` switches to error styling and sets `aria-invalid` + `aria-describedby`; it replaces `hint`.
- `required` renders a red asterisk on the label.
- `Textarea` is `resize-none` by default (`resizable` to opt in) so a drag can't break layout.
- `Select` is a **native** `<select>`: the platform picker on mobile, free
  keyboard and screen-reader support. Options are `SelectOption[]`
  (`{ value, label }`); the chevron is ours, the browser arrow is hidden.

- `leading` / `trailing` take an icon inside the field; the inset is sized for
  a 17px icon, so a narrower glyph (the `@` on Username) passes `className="pl-8"`.

#### The look, and why

Modelled on Geist (Vercel) and shadcn/ui, which most current SaaS dashboards
converge on:

| | Value | Why |
|---|---|---|
| Fill | `bg-surface-card` | A field is a card-coloured hole with a line round it. The old grey-filled field read as disabled next to the disabled email field. |
| Edge | 1px `outline` in `surface-line-strong`, darkening on hover | An outline (not a border) so the 1px → focus change never shifts layout. |
| Height | 40px (`py-2.5`) | Matches `Button size="md"`, so a field and its button line up in a row. |
| Text | `text-base sm:text-sm` | 16px below `sm`: iOS Safari zooms into any focused field under 16px. |
| Focus | brand outline + `ring-4 ring-brand/15` | A soft halo is visible on both themes without the heavy 2px ring; it's what shadcn and Geist do. |
| Error | `outline-danger`, halo `danger/15` | Same shape as focus, so error never means "different size". |
| Label | `text-sm font-medium text-content`, 6px gap | Sentence case. Uppercase tracked labels were removed (see follow-ups). |

antd inputs are given the same values through `AntdProvider`:
`controlHeight: 40`, `controlHeightLG: 44`, `controlOutlineWidth: 4`,
`controlOutline` (and the error/warning variants) at 15% alpha, plus
`hoverBorderColor`/`activeBorderColor` on `Input`, `InputNumber` and `Select`.
**Don't restyle an antd input with classes** (`h-12`, `focus:ring-*`,
`[&_.ant-select-selector]:!…`): the auth pages did, and ended up 48–52px tall
with two stacked focus shadows. Use `size="large"` (44px) where a larger field
is wanted, and `status="error"` for an error.

⚠️ These do **not** `forwardRef`, so they can't be antd `Form.Item` children or
`Dropdown` triggers (see §2). Adding `forwardRef` is the prerequisite if that's
ever wanted.

### Card

```tsx
<Card variant="raised" padding="md">…</Card>
<Card variant="raised" padding="none" className="p-5 sm:p-8">…</Card>
```

| `variant` | Treatment | Use for |
|---|---|---|
| `flat` | hairline border only | the default |
| `raised` | border + `shadow-card` | lifting a card off a busy area |
| `elevated` | stronger border + `shadow-card` | the primary panel on a screen |
| `interactive` | border and fill respond on hover | clickable cards |

`interactive` deliberately does **not** translate on hover any more. A card that
jumps 4px under the cursor makes a grid of them feel unsteady and costs a frame
of layout work; tinting the surface reads as responsive and stays still.

`padding`: `none` \| `sm` (`p-4`) \| `md` (`p-6`) \| `lg` (`p-8`). Use
`padding="none"` + `className` for responsive padding.

Variants are three degrees of **emphasis on a flat surface**, not three rungs of
drop shadow — which is what they used to be. `CardHeader`, `CardTitle`,
`CardFooter` are exported for structured cards.

### Badge

```tsx
<Badge tone="success" pill>50% Off</Badge>
<Badge tone="danger">Delinquent</Badge>
```

`tone`: `neutral` \| `info` \| `success` \| `warning` \| `danger` — mapping to
the four kinds of feedback the app expresses (status, success, warning, error),
so a billing state always uses the same color language.

Badges are **pills by default** and carry a tinted fill with saturated text and
**no border**. At 12px a border plus a fill plus text gives a chip three
competing edges; the fill alone separates it. Pass `pill={false}` only where a
label has to sit flush in a rounded-rect slot.

**`Card` and `Badge` are hook-free and carry no `"use client"`**, so they render
from server components too. The form primitives and `Button` are client
components.

### SegmentedControl

```tsx
const TABS: SegmentedItem<StatusFilter>[] = [
  { id: "all", label: "All", count: 12 },
  { id: "active", label: "Active", count: 9 },
];
<SegmentedControl items={TABS} value={filter} onChange={setFilter} ariaLabel="Filter by status" />

<SegmentedControl kind="options" ariaLabel="Billing interval" value={interval} onChange={setInterval}
  items={[{ id: "monthly", label: "Monthly" }, { id: "annual", label: "Annual", suffix: <Saving /> }]} />
```

**The one control for picking one of a few options in a row** — section tabs
(Billing, Manage Profile, Inventory's status filter), the billing interval, the
rail's theme switch. These were three hand-rolled copies with three different
track colours, paddings and selected styles; do not write a fourth.

The look: a `bg-surface-inset` track with a hairline border, and the selected
segment raised out of it as a `bg-surface-card` thumb with `shadow-card` and
`text-brand-text`. The thumb slides between segments on a per-instance
`layoutId`.

| Prop | Values | Default |
|---|---|---|
| `kind` | `tabs` (switches a section: `tablist`/`tab`) \| `options` (sets a value: `radiogroup`/`radio`) | `tabs` |
| `size` | `sm` \| `md` | `md` |
| `fullWidth` | segments share the container width | `false` |
| `ready` | `false` draws nothing selected, for a value not yet known (the stored theme) | `true` |

Items take an optional `icon`, `count` (a small pill — the number labels the
thing it counts, which is why Inventory's three-card stat strip was deleted),
and `suffix` (any node, e.g. "save $40"). An icon-only item needs `ariaLabel`,
which also becomes its tooltip. Each segment is a button in the normal tab
order; there is no arrow-key roving focus yet.

Not for a row of filter chips that scrolls past a handful of options — the
showcase's categories are `CategoryChips`, a different control.

### PageHeader

```tsx
<PageHeader title="Inventory" subtitle="12 products in your catalog" actions={<Button …/>} />
```

Title, one optional muted line, optional right-hand actions that stack full
width below `sm`. Before this existed the four admin screens used
`text-heading`, `text-3xl` and `text-2xl sm:text-3xl` for the same thing, so
the title changed size as you moved between them.

Because the header renders the page's only `<h1>`, a screen adopting it must
drop its own — two elements saying the same words is a duplicate heading to a
screen reader even when it looks fine.

### Tiles — `tileClasses`, `ProductTile`, `PlanCard`

```tsx
<button className={cn(tileClasses({ selected, interactive: true }), "p-4")}>…</button>
```

A tile is a choosable or linkable block in a grid: hairline border, card
background, `rounded-brand`; selected draws a 2px brand ring instead of the
border, interactive adds the hover border and the focus ring. `tileClasses`
is a class builder (like `controlClasses`), not a component, so the element
stays whatever it semantically is — a `<button>`, a `<Link>`, an `<a>`.

Two components are built on it, and every list of products or plans uses one
of them rather than its own card:

- **`components/products/ProductTile.tsx`** — image well on top
  (`aspect-[4/3]`, `object-contain` on `surface-inset`, so cut-out product
  shots are never cropped; a gallery icon when the image is missing or dead),
  then name, price in `text-lg font-bold`, and muted meta lines. Slots:
  `badge` (top-left over the image), `action` (top-right, rendered as a
  sibling of the link because a button can't nest in an `<a>`),
  `nameTrailing`, `meta`. The inventory passes everything the brand manages
  (Live/Inactive, date added, description); the public showcase passes only
  what a shopper needs (View in AR, price, a two-line description, rating;
  the category is the section heading). Grids: two
  columns on a phone in both — `INVENTORY_GRID` and `SHOWCASE_GRID` —
  rising to four (inventory, beside the rail) and five (showcase).
  `ProductTileSkeleton` is its loading shape.
- **`components/plans/PlanCard.tsx`** — name, price per month, and three key
  facts (product limit, included views, per-view rate). Display mode (the
  pricing page) shows a "See everything included" link that opens
  `PlanDetailsModal` instead of growing the card; selectable mode
  (checkout's "Choose your plan") renders a `<button>` with the selected ring.
  Read the product limit with `planProductLimit(p)` — the API sends
  `total_scans`, not `scans`.

### Index pages — the inventory

A list of resources follows Shopify's index layout: page title and its
page-level action, then **one toolbar** holding everything that shapes the
list (status tabs left; search, a Sort menu and the grid/list switch right —
all 40px tall), then the results. See `inventory/`.

- **Grid and list.** The grid (`ProductCard` on `ProductTile`) sells the
  picture; the list (`ProductList`) is for scanning — thumbnail, status,
  3D-model readiness, price, date. The choice is saved per device in
  `localStorage` (`snaptap.inventory.view`), read after mount.
- **Sorting is server-side** (`sort` on `/product/brand-id`, a whitelist with
  an `id` tiebreaker). The list is paginated; sorting the loaded pages on the
  client would sort a fraction of the catalog.
- **Row actions sit behind one `⋯`** (`ProductActions`): open, view in AR,
  copy AR link, make live / hide. On a tile it appears on hover or focus
  where there is a mouse (`[@media(hover:hover)]`) and always shows on touch.
  Delete is not there — it needs a confirmation, on the product's page.
- A list row is one link: a stretched link (`after:absolute after:inset-0`)
  over a CSS-grid row, with the `⋯` lifted above it (`relative z-10`). Focus
  shows on the row through `has-[a:focus-visible]`.
- Pages of 12 fill whole rows at 2, 3 and 4 columns.
- antd doesn't set `aria-expanded` on a `Dropdown` trigger; style the open
  state with `[&.ant-dropdown-open]:`.

### Analytics pages — Insights

The shape Shopify, Stripe and Vercel analytics share. See `insights/`.

1. **Range picker top-right** in the `PageHeader` actions — a small
   `SegmentedControl` (`7D / 30D / 90D / 12M`), remembered per device.
   Every number on the page follows it.
2. **KPI strip** (`KpiStrip`): one card split into cells, not four floating
   cards — they are one reading. Each value carries a `DeltaChip` against the
   **previous period of the same length**. Growth from zero says "New", not
   "+∞%"; nothing in either period shows no chip at all.
3. **Main chart** (`ViewsChart`): this period as a brand area, the previous
   period as a dashed `content-subtle` line underneath, so "is this good?" is
   answered on the chart. Y ticks are four even, round steps with compact
   labels (`niceTicks`); X labels are thinned by width
   (`interval="preserveStartEnd"`). An empty range shows a message over the
   axes instead of a flat zero line that looks like broken data.
4. **Breakdowns below**: a top-N panel (bars are each item's share of the
   period's total, not of the leader's) beside a summary card with its own
   link out.

Rules that came out of building it:

- **Series come zero-filled from the server.** A missing bucket must be a 0,
  or the chart draws a straight line across the gap as if the two sides were
  neighbours.
- **Bucket dates are UTC; format them with `timeZone: "UTC"`**, or a day shows
  as the day before west of Greenwich.
- **Billing numbers come from `/subscription`** (`views_this_month`,
  `views_included`, `usage_accrued`…) and are only formatted here — never
  summed or priced on the client.
- **Count products from product rows** (the list endpoint's `total`), not
  `brand/detail`'s stored `active_products` counters, which can drift.
- Chart colours come from `usePalette()` — recharts takes colour strings,
  not classes.

`ProductThumb` (`components/products/`) is the list-size product picture
used by the inventory list and the top-products panel.

### Detail pages and editing

A single resource (a product) follows Shopify's details template:
breadcrumb, then the title with its status badge and the page's actions
(primary action, then a `⋯` menu holding the destructive one), then two
columns — `lg:grid-cols-[minmax(0,1fr)_340px]`. The main column holds what
defines the resource (media, description); the sidebar holds what describes
or acts on it (price, status, facts, sharing). Each block is a titled card
whose own actions sit in its header. See `inventory/[id]`.

The page skeleton waits for the resource's data only, never its images. Once
the data is in, the whole page renders and the photo downloads on its own. The
Media box pulses with `Skeleton` until the photo's `onLoad`, then the photo
fades in; a failed load shows "No image yet". Load and failure are tracked per
URL, so a replaced photo starts afresh. A cached photo skips the skeleton,
because `complete` is checked when the element mounts.

Editing opens in a right-hand antd `Drawer` (`min(520px, 100vw)`), not a
centred modal: the page stays visible, the form gets the full height, and
the save bar is pinned in the footer. The drawer keeps a local draft reset
from the resource every time it opens, so closing without saving discards;
Save is disabled until something changed, and errors show only after the
first save attempt. See `EditProductDrawer.tsx`.

### Settings pages — `SettingsCard`

Account settings follow Vercel's, GitHub's and Linear's shape: a
`SegmentedControl` of sections, and in each section a stack of
`SettingsCard`s capped at `max-w-3xl` (forms read badly at full width). See
`manage-profile/`.

```tsx
<SettingsCard
  title="Password"
  description="Use at least 6 characters."
  onSubmit={save}                       // wraps the card in a <form>: Enter submits
  footerNote="Forgot it? Sign out and use “Forgot password”."
  footerAction={<Button type="submit" size="sm" disabled={!dirty}>Update password</Button>}
>
  …fields…
</SettingsCard>
```

- **One card, one save.** Each card keeps its own draft and saves only
  itself, so changing a password doesn't resubmit the bio, and an error lands
  next to its cause. It replaced a single "Save All Changes" at the foot of a
  long column.
- The footer note says what saving does or a constraint, and becomes "You
  have unsaved changes" while dirty; a ghost **Discard** appears beside Save.
- Save is disabled until something changed; validation errors show only after
  the first save attempt; a server error that names a `field` (a taken
  username) is shown on that field instead of a toast.
- Destructive actions live in their own section in a `tone="danger"` card,
  one row per action, each confirmed in a modal that says exactly what
  happens (and asks for the password before deletion).
- Read live data from the API, not the `brand` cookie — it is written at
  login and never refreshed.

### Skeleton / SkeletonList

```tsx
<Skeleton className="h-9 w-48" />
<SkeletonList count={5} />
```

Prefer a skeleton to a spinner **whenever the shape of the result is already
known** — a list of rows, a form, a card grid. It reserves the space the
content will take, so nothing jumps when the data lands. `SkeletonList`'s
default row height is `ProductCard`'s on purpose.

A spinner is for the case where you genuinely cannot say what is coming.

### Spinner / SpinnerBlock

```tsx
<Spinner size="sm" label={null} />        // inline, next to your own text
<SpinnerBlock label="Loading product…" /> // centred, fills its container
```

`label` is announced to assistive tech; pass `null` only when adjacent visible
text already says it. Honours `motion-reduce`.

### Alert

```tsx
<Alert tone="danger" title="Payment failed">Your card was declined.</Alert>
```

Tones reuse the status `-subtle` / `-text` / `-line` role triples, so an alert
cannot land on an unchecked colour pair. It renders `role="status"`, not
`role="alert"` — `alert` interrupts a screen reader mid-sentence and is for
something that needs attention *right now*, not for the result of the action
the user just took.

### Toast

```tsx
import { toast } from "@/app/utils/toast";   // never straight from react-toastify
toast.success("Saved.");
toast.error("Could not remove the card.");
```

The wrapper keeps react-toastify's API and adds a default per kind: how long
it stays and how a screen reader hears it.

| Kind | Stays | Role |
|---|---|---|
| `success` | 4 s | `status` |
| `info` | 5 s | `status` |
| `warn` / `warning` | 7 s | `alert` |
| `error` | 8 s | `alert` |

A call's own `autoClose` or `role` wins. Every toast pauses while hovered, while
focused, or while the window is in the background, and has a close button. That
makes the timer a ceiling, not a race (WCAG 2.2.1). The look is in
`globals.css` under "Toasts", all on role variables:
- a `surface-card` card with a hairline border and the popover shadow, in the
  page's own font;
- the kind shown only by a tinted icon chip (`-subtle` fill, `-line` ring,
  solid glyph), with the text always `content`;
- a short rise-and-fade, reduced to a fade under reduced motion;
- inset cards on phones, never edge-to-edge.

It follows dark mode wherever the admin shell is mounted. The glyphs are inline
SVG, not iconify: "Server unreachable" is the toast that must render with no
network.

Before this it was the library's stock box: a generic sans-serif, its own
off-palette colours, white in dark mode, a bounce-in, edge-to-edge with square
corners on phones, and one 3-second timer for everything. That was too short
for a sentence like "We could not confirm your card with Safepay."

Don't use a toast for something the user must act on, or must still be able
to see after it closes. That is an inline `Alert`, a field error, or a panel,
as the sign-up conflict notice already is.

### EmptyState

```tsx
<EmptyState icon="solar:box-minimalistic-linear" title="No products yet"
            description="…" action={<Button>Add one</Button>} />
```

`variant="card"` (default) draws its own panel; `variant="bare"` is for when it
already sits inside one. An empty state always says **what to do next**, not
just that there is nothing — "No products yet" alone is a dead end.

### Avatar

```tsx
<Avatar src={brand.logo} name={brand.name} size="lg" />
```

Falls back to initials, and `onError` demotes to initials too — a dead image
URL otherwise leaves a broken-image glyph, which looks like an app bug rather
than missing data. Rings use `ring-surface-card`, never `ring-white`: on a dark
card a white ring is a bright halo.

---

### The two shells

The app renders under one of three chromes, chosen in `src/app/app/layout.tsx`
(the heading predates the third; the auth frame is small enough to live here):

| | Marketing chrome | Auth frame | Admin shell |
|---|---|---|---|
| Where | everything else | `/app/login`, `/app/sign-up`, `/app/forgot-password`, `/app/reset-password` — `AUTH_PATHS` in `layout.tsx` | `/app/inventory`, `/app/insights`, `/app/subscription-page`, `/app/manage-profile` — the list is `ADMIN_ROUTE_PREFIXES` in `components/admin/adminNav.ts` |
| Nav | floating top `Navbar` + `Footer` | `AuthLayout`'s slim header: logo + one sign-in/sign-up link | fixed 260px left rail (`AdminShell`), drawer below `lg` |
| Page owns | its own top padding to clear the fixed navbar | only the form — wrap it in `AuthLayout` | nothing — the shell owns background and height |

Adding an admin screen means adding its prefix to `ADMIN_ROUTE_PREFIXES` and
writing the page with **no** `min-h-screen`, **no** `bg-surface-page` and **no**
`pt-24`-style navbar offset. The shell supplies all three; repeating them
double-pads the page and double-paints the background.

Three things the shell settled that are easy to get wrong again:

- **One rail only.** Billing and Manage Profile each used to have their own
  320px rail. Two rails side by side and neither reads as primary, so both
  became horizontal pill rows under the page title. A *section's* tabs are
  tabs; the app's destinations are the rail.
- **The content is white and the rail is tinted.** This reversed an earlier
  choice (white rail, grey content). The worry then was that white cards on a
  white page lose their edges — but cards here are drawn by their border, not
  by contrast with the page, so they still read; and a white work area gives
  the content the most contrast while the navigation recedes, which is how
  Linear, Stripe and Notion lay out the same shell. Mechanically, the shell
  root carries `.admin-canvas`, which redefines `--s-canvas` to the card value
  for its subtree, so every admin screen follows without editing it. The rail
  uses `bg-surface-rail` (neutral-50 light / neutral-925 dark) with its own
  `surface-rail-hover`, because `card-hover` is the same step as the rail and
  a hover would vanish.
- **One frame for every page: `AdminPage`.** Gutter `px-4 pt-8 pb-20
  sm:px-8 lg:px-12`, column `max-w-7xl`. Pages used to set these themselves —
  inventory and insights at `max-w-7xl`, product detail, billing and profile
  at `max-w-5xl` — so on a wide screen the narrower pages sat in a smaller
  centred column, looked padded out, and their left edge jumped as you moved
  between pages. Content that reads better narrower (the profile form) caps
  its own block, left-aligned, inside the frame.
- **The shell waits for `isInitialized`, not just `isLoggedIn`.** The session
  is read from a cookie in an effect, so on first paint a signed-in user looks
  signed out. Deciding then renders the marketing navbar and swaps it a tick
  later — a visible flash on every admin page load.
- **Loading never covers the rail.** The rail stays on screen and only the
  content area waits:
  - `app/app/loading.tsx` (Next's route fallback) renders in the page's place
    inside `AdminPage`, never as a `fixed inset-0` overlay. The old one was a
    full-window blur, so every sidebar click blanked the whole portal.
  - Rail clicks go through `AdminShell`'s `navigate()`, a React transition.
    While it is pending, the clicked item lights up at once with a spinner,
    and the rail is disabled so a second click can't queue another
    navigation. The content area dims, with a 2px progress bar along its top
    edge only.
  - A page's own data loading is a skeleton inside `AdminPage`. It never
    returns a full-screen loader, and it never locks the rail: a seller on a
    slow page must still be able to leave it.

- **`/app/docs` opens in a new tab.** It is a public route with its own
  section sidebar, so following it in place left the shell and brought the
  marketing navbar back; nesting it inside the shell would have put two rails
  on screen again. Rail items carry an `external: true` flag in `adminNav.ts`,
  which renders them as `<a target="_blank" rel="noopener noreferrer">` with a
  trailing `mdi:open-in-new` glyph — so the shell is never lost, and the link
  looks like what it does before you click it.

---

### Auth pages — `AuthLayout`

Sign in, sign up and both password steps share
`components/auth/AuthLayout.tsx`: the form in a 400px column on the left, a
brand panel on the right from `lg` up (the live 3D viewer, one line, three
points), and a slim header and footer of their own. Research and reasoning:

- **No marketing navbar.** Vercel, Linear and Stripe all drop it on auth
  pages: logo, plus the one link that matters ("New to SnapTap? Start free
  trial" / "Already have an account? Sign in"). The old pages sat under the
  full bar, which showed "Login" on the login page and overlapped the top of
  the card.
- **The form comes first, and the panel goes below `lg`.** On a phone the
  panel would be a scroll of decoration between the user and the submit
  button. Every page uses the same panel; before, two had a 3D shoe and two
  had an icon in a tinted square, with the page title repeated on both sides.
- **Headings are a title and a sentence, `AuthHeading`.** No icon tile, no
  uppercase eyebrow, no "Business Login" / "Partner Registration". Buttons
  say the action: "Sign in", "Create account", "Send code".
- **Sign-up asks for what the server requires, and no more.** Brand name,
  username, email, password, phone (Safepay needs it), and country (it sets
  regional pricing). Website, category, headquarters and logo sit behind an
  optional disclosure: all four can be edited in Manage Profile, and Baymard
  and web.dev both find that every up-front field costs sign-ups. The
  disclosure hides with `hidden`, not by unmounting, so typed values survive.
  Field hints say *why* ("Needed for billing.", "Sets the prices you see.")
  and the password rule is shown before submit, not in an error after it.
- **Sign-up ends on a "Check your email" screen**, with resend and "use a
  different email". It used to be a toast over the still-filled form.
- **Autocomplete is set on every field** (`username`, `current-password`,
  `new-password`, `email`, `tel`, `organization`, `url`), so password managers
  and autofill work, and the reset step carries a hidden `username` field so
  the new password is saved against the right account.
- **The code boxes accept a whole code in the first box.** iOS and Android
  autofill (`autocomplete="one-time-code"`) put all six digits there; the old
  handler kept only the last digit, so autofill never worked.
- **Errors go on the field.** "No account with that email" on forgot password
  is `form.setFields`, not a separate red line with a ⚠.

All colour is role tokens, so these pages can follow the theme once the
public side gets one (they render light today, like every page outside the
admin shell).

### The public header — `Navbar`

`components/navbar.tsx`, on every marketing page. Logo + wordmark on the
left, Product / Pricing / Docs in the centre, actions on the right, in one
floating bar.

- **Links, not buttons.** It used `<button onClick={router.push}>`, so
  nothing opened in a new tab, nothing prefetched, and crawlers saw no
  navigation. Current page is `aria-current="page"`, drawn as an inset pill.
- **No "Home" item.** The logo goes home.
- **Signed out: "Sign in" + "Start free trial"** (it was "Login" / "Join Now";
  the trial wording matches the pricing page). **Signed in: one "Dashboard"
  button.** The old signed-in bar swapped in Inventory / Insights and an
  account menu with its own sign-out modal: a second copy of the admin rail.
  Actions render only after `isInitialized`, so a signed-in visitor never
  sees the signed-out buttons flash first.
- **It doesn't move.** No shrink on scroll, no hover scaling (NN/g: leave a
  sticky header still). Constant `h-14` bar, `bg-surface-card/95`
  (`/90` with backdrop blur), `border-surface-line`. The old
  `border-white/40` vanished on the white page, and 80% opacity turned the bar
  grey over the dark home sections.
- **Phones:** flex, not the three-column grid (two equal halves squeezed the
  trial button over the logo). The bar keeps the primary action; the menu
  holds the links, plus "Sign in" below `sm`. Nothing appears in both. Esc,
  an outside click and choosing a link all close it.

### Home page

`src/app/app/home/components/`, rendered by `main-screen.tsx`. One story told
once, in the order a visitor asks it:

| Section | Answers | File |
|---|---|---|
| Hero, how it works, use cases, features | What is it? How does it work? Is it for me? What do I get? | `story/LifecycleStory` (`#how-it-works`), the page's opening: one sticky stage scrubbed by scroll. Its first frame is the hero (the page's `h1`, both actions, proof points); then one product from scan to a customer's AR view; then "Who it's for" and "Features" as cards, ending on both actions again. Text and visual swap halves per chapter, starting from the reader's side (so from the right in Arabic); the scenes themselves are never mirrored. Each side swap has its own ~80vh of scroll (`storyT` in `story/geometry.ts`) and the captions hand over around it. Reduced motion gets `HeroSection`, `StepsSection`, `UseCasesSection` and `FeaturesSection` instead. |
| Try it | Can I see it working? | `TrySection` (`#try`): the QR code, or on a touch screen the one interactive model with its AR button. The page ends here. |

Every section opens with `SectionHeading` (eyebrow, title, one sentence) and
sits in `pageContainer` (`max-w-6xl`), so they read as one page. Both, and
`ClosingCtaSection`, live in `components/marketing/` because the product page
uses them too. What the
research behind it found, and what changed:

- **The headline names the outcome.** "Let customers see your products in
  their own space." It was "SnapTap: The Ultimate AR Product Viewer", a
  category claim, with the description marked up as an `<h2>`. Landing-page
  audits consistently find outcome headlines beat category claims.
- **One primary action, everywhere: Start free trial.** The second option is
  always the lower-commitment one, "Try it on your phone" (jumps to the QR
  code) or "See pricing". The old page had Start as Seller, Learn More,
  Explore as a Customer and Start as a Seller again.
- **Each fact once.** Seven sections each restated the feature list. QR codes,
  embedding and analytics were described three times, and there were two
  "how it works" sections (four steps, then three). The page went from about
  8,900px to about 4,700px on desktop.
- **No scroll-pinned slider.** Snap · Tap · Experience held the screen for 3.6
  viewport heights while swapping text. NN/g's scrolljacking research found
  that reading inside a hijacked scroll is the worst case for usability. Now
  it's three cards using the same scenes.
- **Only true claims.** The old copy promised "QR scans, session durations and
  conversion attribution… in real time" (Insights counts AR views per
  product), "upload a model" (capture is the iPhone app's LiDAR scan), and
  carried four "(coming soon)" items. Check a claim against the product
  before adding it. No client logos: `components/client.tsx` (unused) holds
  Google / Netflix / Zara marks. Show a logo only for a real, consenting
  customer.
- **The demo is a call to action.** The QR code moved from the bottom of the
  page to its own section, linked from the hero. On a touch screen
  (`pointer-coarse:`) the QR code and the hero's "Try it on your phone" are
  hidden, since you can't scan your own phone, and the copy points to the
  model's own AR button instead.
- **No prices on the home page.** They live on `/app/pricing`, which reads
  them from the server; the FAQ links there.
- **Light, on role tokens.** The two `#020d14` bands with grid overlays and
  glows are gone. The only coloured block is the closing CTA (`bg-brand`).

### Product page

`src/app/app/product/`. The home page answers "what is it, and is it for
me?"; this page answers "what exactly do I get?". So it follows the product
the way a product moves through SnapTap, and it doesn't repeat the home
page's use cases or FAQ.

| Section | Answers | File |
|---|---|---|
| Hero + tour | What is this page, and where is the part I care about? | `ProductHero` (four anchor cards) |
| Capture | How do products get in? | `CaptureSection` (`#capture`) |
| Manage | What do I run it from? | `ManageSection` (`#manage`) |
| Share | How does it reach customers? | `ShareSection` (`#share`) |
| Your customers | What do they see, on which device? | `CustomerSection` (`#customers`) |
| What you need | Can I use it? | `RequirementsSection` |
| Pricing | What does it cost? | `PricingOverview` (`#pricing`, plans from the API) |
| Closing CTA | Start | `ClosingCtaSection` |

Capture and Manage use `FeatureSplit`: heading plus three points on one side,
a picture on the other, zig-zagging from `lg` up with the picture always
second on a phone. `page.tsx` is a server component and exports the page's
`metadata`; only `CustomerSection` (the model viewer) and `PricingOverview`
(the plans fetch) are client components.

What the research found (product pages should orient, show fit and prove,
from buyer questions, not a feature dump), and what changed:

- **A tour, not a second home page.** The old page had its own 5-step "how it
  works", a 4-step "for customers", three use cases and a nine-card feature
  grid. Most of it restated the home page. Each section now covers one stage,
  and the hero's anchor cards let a visitor jump to the one they came for.
- **Claims checked against the code.** Removed: the "SnapTap marketplace"
  use case (no marketplace exists in the app or the API), "notifies you the
  moment your product is live" (no such notification), "< 5 min scan to AR"
  (never measured), "reduces returns" for restaurant dishes, and the "(coming
  soon)" cards. Added what was real but unmentioned: the **showcase page**
  (`/app/showcase/[brandId]`, every live product with category filters and its
  own QR code), hiding a product, and what a computer does with the link.
- **Requirements stated plainly.** iPhone 12 Pro or a later Pro model (Object
  Capture needs LiDAR and an A14), iOS 18 (the app's deployment target), and
  for customers an iPhone or an Android phone with Google Play Services for
  AR. Update `RequirementsSection` if either changes.
- **A dashboard sketch with no numbers.** `ManageSection` draws the inventory
  with the real `Badge` ("Live" / "Inactive") and bars instead of figures, so
  it can't be read as a performance claim.
- **Same building blocks as home.** `SectionHeading`, `pageContainer`,
  `ButtonLink`, role tokens. The three `#020d14` bands, the grid overlays and
  the hand-rolled `rounded-full` buttons are gone, and so is the framer
  fade-in on every card.

### Public showcase — `/app/showcase/[brandId]`

The one page a brand's **customers** see, mostly opened from a QR code on a
phone and read like a menu. No marketing chrome; the brand is the subject.

| Part | What it does |
|---|---|
| `ShowcaseHeader` | Sticky, fixed `h-16`: logo, search (the widest thing in the bar), Share. The brand name shows from `lg`; below that the logo stands for it. |
| `ShowcaseHero` | The store's header: `BrandMark` (the brand's real logo, whole, on white; initials on the brand fill if it has none), name, the brand's own description clamped to two lines with "More" only when the clamp hides text, then the product count. |
| `CategoryChips` | Sticky at `top-16`, under the header. Every category with its count, from the server, so the row is complete before the pages load. A chip is an exact server-side filter. |
| Product list | With more than one category and no chip selected, one `h2` heading per category, in the server's order (category, then newest; uncategorized last as "Other"). The cards carry a two-line description and no category, which the heading already says. |
| Loading | Infinite scroll up to 48 products, then "Showing 48 of N" and a **Show more products** button, so the footer stays reachable. |
| `[brandId]/layout.tsx` | `generateMetadata`: the tab title and the link preview carry the brand's name, description and logo. |

Why, briefly:

- **Products in the first screen.** The decorative cover band was 112px on a
  phone, above a 2-line hero. QR-menu guidance consistently puts content and
  speed first; the band went, and the first product row now starts in the
  first phone screen.
- **Category access always in reach.** QR-menu guidance recommends visible,
  sticky category navigation over a long scroll; the counts tell a
  section of two from a section of forty before the tap.
- **A menu reads in sections.** Restaurant menus and food-ordering apps group
  by section, so the list does too, and the server orders by category so a
  section stays together across pages.
- **Descriptions are shown, short.** A dish's ingredients or a chair's
  material is what a shopper decides on. Baymard: keep list-item text tightly
  controlled, so two lines, clamped.
- **Hybrid loading.** NN/g: endless scrolling hides the footer and suits feeds
  better than finding a particular item. Baymard found auto-load followed by
  a "Load more" button worked best for product lists.
- **The brand's identity, not ours.** Brands upload a logo at sign-up; the
  page used to show their initials. "Powered by SnapTap" stays one quiet line.

### The rest of the public site

The pages around the home and product pages, audited together. Every one now
uses `pageContainer`, the eyebrow + sentence-case `h1` opening, and role
tokens; none fades content in on scroll.

| Page / part | What changed, and why |
|---|---|
| `Footer` | A light band (`surface-inset`, hairline top) with Product / Company / Legal columns. It was near-black with blurred glows, a gradient wordmark, a shimmering quote card, all-caps headings and copyright, and it faded in on scroll, so a fast scroll met an empty dark block (NN/g: main content animating in after scrolling slows people down). The legal name and registered address stay on every page for payment-gateway review. |
| Pricing | Plans first: a two-line heading sits over the cards. The full-screen hero whose only button was "See All Plans" is gone, the cards no longer fade in, a short FAQ (views, trial end, changing/cancelling, currency) follows them, and the closing block is one enterprise line, "More than a plan can hold?". The FAQ quotes no figures; the cards read them from the server. |
| `LegalLayout` (`navigations/components/`) | Terms, Privacy and Refunds: heading + "Last updated", then the text at ~70ch beside a table of contents built from the page's own `h2`s (sticky from `lg`, collapsible above the text on a phone, current section highlighted). The policy text itself is unchanged. |
| Contact | Two columns: contact rows on the left, the form on the right. The form is a `mailto:`, so its button says **Open in email app**; it said "Send Message" and then opened a mail app. |
| About (`/app/solara`) | Same story and facts; the blobs, dash eyebrow, split two-colour headline, italic quote and black DUNS pill are gone. Company details are a plain `dl`. |
| `not-found.tsx` | A branded 404 with the logo, a plain sentence, a home button and the four likeliest destinations. Next's default was white-on-black text with no way back. |
| `verify-email` | In `AuthLayout`, like the rest of sign-up. It had an indigo gradient and an indigo button, colours SnapTap doesn't use. |
| `loading.tsx` | A spinner in the page's space. It was a full-screen `z-[9999]` takeover with a bouncing gradient cube and spaced capitals, covering the navbar on every slow navigation. |
| Docs | Moved onto role tokens without a visual change; the one code sample stays deliberately dark. |

**Metadata.** Each public route sets its own title, description and canonical
through `utils/metadata.ts` (`pageMetadata`), with the root's
`"%s | SnapTap"` template. The root used to set `canonical: "/"`, which every
page inherited, so Pricing, Docs and the legal pages all declared themselves
copies of the home page. The share image is generated by
`app/opengraph-image.tsx`; the old one pointed at a file that doesn't exist.
The home page's `SoftwareApplication` schema, which advertised a price of 0,
was removed.

**Left as is, on purpose:** the "50% off" badges and struck-through prices on
the plan cards. That is a pricing decision, not a layout one: a permanent
"was" price that is never charged is the pattern FTC pricing guidance calls
fictitious, so it needs an owner's call rather than a redesign.

### Illustrations

The marketing pages draw themselves with SVG scenes in
`src/app/app/components/visuals/`, not photographs — `primitives.tsx` holds
the shared parts (`Scene`, `Phone`, `Chair`, `QrCode`, `ArCorners`,
`ContactShadow`, and the `C` palette), `SliderScenes.tsx` the dark 4:3 scenes
for the home page's three steps, `CardScenes.tsx` the light 2:1 and 4:3 card scenes.

They are part of the design system because they use its colours and because
they follow one rule that overrides visual preference: **never put text inside
a picture.** Copy in an SVG can't be translated, selected, searched or read
aloud, and it ignores the type ramp. Depicted UI chrome (a tab pill, a browser
bar) is the exception — that's an interface being drawn, not prose.

Full rules, including the aspect-ratio and hydration traps, are in
`IMPLEMENT_FEATURE.md` §Marketing Illustrations.

---

## 5. Motion

Presets in `src/app/utils/motion.ts`:

- `SPRING_DEFAULT` — critically damped (`bounce: 0`). **The default for UI.**
- `SPRING_MOMENTUM` — slight bounce (`bounce: 0.2`). Only when a gesture carried
  momentum (a flick, a drag release). Overshoot on a menu that merely faded in
  reads as wrong; on a card you flicked it reads as right.
- `TAP_SCALE` / `HOVER_SCALE` — press and hover feedback.

Prefer springs over fixed-duration CSS transitions for anything a user can
touch: a spring animates from the element's *current* value, so it can be
grabbed and reversed mid-flight, which a `@keyframes` animation cannot.

### Reduced motion / transparency / contrast

`MotionProvider` wraps the app in `MotionConfig reducedMotion="user"`, so
**every** `motion.*` component site-wide honours `prefers-reduced-motion`
automatically — transform/layout animations dropped, opacity fades kept. No
per-component media queries needed for framer-motion.

`globals.css` covers what `MotionConfig` can't reach:

- the two hand-rolled CSS `@keyframes` animations (`.animate-scroll`, `.animate-slideDown`)
- `prefers-reduced-transparency` → translucent surfaces become near-solid
- `prefers-contrast: more` → solid backgrounds with a defined border

Reduced motion means a *gentler* equivalent, not no feedback — keep opacity and
color changes that aid comprehension.

---

## 6. Adoption status

**Tokens: complete.** The three-layer colour architecture and both themes are
in place; shape, elevation and type were already migrated.

| | Before | Now |
|---|---|---|
| `rounded-[6px]` literals | 306 | **0** |
| Hardcoded brand hex | 421 | **0** |
| antd `!important` brand overrides | 41 | **0** |
| `[&_.ant-modal-content]:!rounded-[6px]` | 7 | **0** |
| Generic box-shadows (`shadow-sm` … `shadow-2xl`) | 87 | **0** |
| Arbitrary `shadow-[…]` literals | 4 | **0** |
| `border-slate-*` (incl. `border-b-slate-*`) | 153 | **0** |
| `font-black` | 31 | **0** |
| Ad-hoc radii (`rounded-lg/md/[8px]/[11px]/…`) | 18 | **0** |
| Themes | 1 | **2 + system** |

**Primitives: imported in 23 files.** Every admin screen
(`inventory`, `inventory/[id]`, `insights`, `subscription-page`,
`manage-profile`, `showcase/[brandId]`, `reactivate`) renders through them.

**Dark mode is shipped for the signed-in app.** The role layer is global, so
the marketing pages inherit the machinery but not the migration — they still
read `slate-*` and `snaptap-*` literals and are light-only by design, which is
why the theme toggle lives in the admin rail and not the public navbar.

**Hover never moves a shadow.** An `elevated` card keeps the same `shadow-card`
at rest and on hover; what changes is the border. 13 `hover:shadow-card-hover`
lifts were removed for this — it is the thing that most reliably dates a card
grid, and the elevation ramp exists to separate *layers*, not to animate. Solid
pill buttons carry no resting shadow at all.

**Remaining antd `Button`s are all in `Form.Item` or `Dropdown` files** and stay
there by the rules in §2. They inherit brand colour from `AntdProvider`, which
now subscribes to the theme and swaps in `darkAlgorithm` — antd computes its
palette from a seed and cannot read CSS variables, so it has to be handed
resolved values.

### Known follow-ups

1. **About 10 `slate-*` literals remain** (December 2026): the docs' code
   sample, which is meant to stay dark, and a handful in `reactivate`,
   `billing-history`, `Button` and `AdminShell`. They are the reason the
   Tailwind palette is deliberately **not** reset (`--color-*: initial`) —
   doing that today would blank them. Reset it once the count reaches zero.
2. **~25 ad-hoc `<button>` elements** remain in dashboard views (53 `<button>`
   total, most inside primitives). They are pills now, but replacing them with
   `Button` is what makes press feedback and focus rings consistent.
3. **`forwardRef` on the form primitives** would unlock antd `Form.Item` usage
   and let the auth forms move off antd `Input` (the profile form already has:
   it uses plain state). Do it with the validation behaviour tested — these
   are login and payment paths.
4. **Marketing pages are not themed yet** and are intentionally out of scope
   until the admin side is signed off. When they move, they need the same
   role-token sweep plus a decision about whether the public site gets a theme
   switch at all.
5. **Marketing eyebrow labels** still use `uppercase tracking-wide*`. That is a
   legitimate section-label pattern and is deliberately kept; what was removed
   was uppercase tracking on *form field labels and whole sentences*.
6. ~~Hand-rolled cards sit at `rounded-brand` while `Card` is `rounded-card`.~~
   **Done** — every outer-most panel is `rounded-card`; `rounded-brand` is left
   only on things *inside* a panel, which is the nesting rule.
7. ~~The auth pages are fixed-light.~~ **Done**: they are on role tokens and
   `AuthLayout` (see *Auth pages*). They still render light, because no theme
   is applied outside the admin shell; that is follow-up 4.

### Adding a primitive

Put it in `ui/`, export it from `ui/index.ts`, style from tokens (no hex, no
`rounded-[6px]`), merge classes with `cn()`, keep it free of API calls and
feature knowledge, and omit `"use client"` unless it needs hooks or handlers.
