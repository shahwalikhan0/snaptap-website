/**
 * Shared building blocks for the home-page scene illustrations.
 *
 * These replaced seven AI-generated stock photos. The photos were 384×256 to
 * 1024×1024 — upscaled 2× in their slots on any retina screen, which is why
 * they read as soft — and one of them had English marketing copy baked into
 * the pixels, so it could not be translated, could not be read by a screen
 * reader, and got sliced by `object-cover`.
 *
 * Drawing them instead fixes all of that: one vector is sharp at any density,
 * costs ~4KB against 30–70KB, takes its colours from the design tokens so it
 * follows the brand, and every string in it stays real text.
 *
 * Two scene families, because they sit on opposite backgrounds:
 *   dark  → the Snap/Tap/Experience slider, on #020d14
 *   light → the Overview cards and CoreValue panel, on white
 *
 * Everything here is pure and hook-free, so the scenes render from server
 * components. No "use client".
 */
import { ReactNode } from "react";

/** Mirrors the brand tokens in globals.css. SVG attributes need literals. */
export const C = {
  blue: "#00a8de",
  blueDark: "#007cae",
  blueDeep: "#006080",
  ink: "#0f172a",
  slate700: "#334155",
  slate500: "#64748b",
  slate400: "#94a3b8",
  slate200: "#e2e8f0",
  slate100: "#f1f5f9",
  slate50: "#f8fafc",
  white: "#ffffff",
  // Dark-scene surfaces, keyed to the slider's #020d14 backdrop.
  night: "#020d14",
  night2: "#0a1b26",
  night3: "#122b39",
  nightLine: "#1d3f52",
} as const;

export interface SceneProps {
  className?: string;
  /** Becomes the accessible name. These are informative, never decorative. */
  title: string;
}

/**
 * Scene wrapper. `slice` makes the SVG behave like `object-cover` so these
 * drop into the existing `fill` image slots without touching their layout.
 */
export function Scene({
  viewBox,
  title,
  className,
  children,
}: SceneProps & { viewBox: string; children: ReactNode }) {
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={title}
      className={className}
    >
      {children}
    </svg>
  );
}

/**
 * A phone, drawn once. The scenes differ in what is *on* the screen, so the
 * device itself is shared — seven hand-drawn phones would drift in corner
 * radius and bezel width and make the set look assembled rather than designed.
 *
 * `screen` is clipped to the display area, in that area's own coordinates
 * (0,0 to `sw`×`sh`), so a scene can compose a screen without doing bezel
 * arithmetic.
 */
export function Phone({
  x,
  y,
  w,
  h,
  rotate = 0,
  dark = false,
  id,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
  dark?: boolean;
  /** Must be unique per rendered scene — it namespaces the clip path. */
  id: string;
  children?: (dims: { sw: number; sh: number }) => ReactNode;
}) {
  const bezel = Math.max(3, w * 0.045);
  const r = w * 0.13;
  const sw = w - bezel * 2;
  const sh = h - bezel * 2;
  const body = dark ? C.night3 : C.ink;
  const screenBg = dark ? C.night2 : C.white;

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate} ${w / 2} ${h / 2})`}>
      <rect
        width={w}
        height={h}
        rx={r}
        fill={body}
        stroke={dark ? C.nightLine : C.slate700}
        strokeWidth={1}
      />
      <rect
        x={bezel}
        y={bezel}
        width={sw}
        height={sh}
        rx={r - bezel * 0.7}
        fill={screenBg}
      />
      <clipPath id={`${id}-screen`}>
        <rect
          x={bezel}
          y={bezel}
          width={sw}
          height={sh}
          rx={r - bezel * 0.7}
        />
      </clipPath>
      <g clipPath={`url(#${id}-screen)`}>
        <g transform={`translate(${bezel} ${bezel})`}>{children?.({ sw, sh })}</g>
      </g>
      {/* Dynamic-island notch, sized off the device so it scales with it. */}
      <rect
        x={w / 2 - w * 0.13}
        y={bezel + h * 0.012}
        width={w * 0.26}
        height={Math.max(3, h * 0.022)}
        rx={h * 0.011}
        fill={body}
      />
    </g>
  );
}

/**
 * The four corner ticks every AR tracker draws around a recognised object.
 * It is the single most legible "this is augmented reality" cue available
 * without resorting to the glowing wireframe mesh the stock photos used.
 */
export function ArCorners({
  x,
  y,
  w,
  h,
  color = C.blue,
  len = 14,
  sw = 2.5,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
  len?: number;
  sw?: number;
}) {
  const d = [
    `M${x} ${y + len} L${x} ${y} L${x + len} ${y}`,
    `M${x + w - len} ${y} L${x + w} ${y} L${x + w} ${y + len}`,
    `M${x + w} ${y + h - len} L${x + w} ${y + h} L${x + w - len} ${y + h}`,
    `M${x + len} ${y + h} L${x} ${y + h} L${x} ${y + h - len}`,
  ];
  return (
    <g fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round">
      {d.map((p, i) => (
        <path key={i} d={p} />
      ))}
    </g>
  );
}

/**
 * The soft elliptical contact shadow under a placed object. AR viewers all
 * render one because without it a model looks pasted on rather than resting
 * on the floor — the same reason it matters here.
 */
export function ContactShadow({
  cx,
  cy,
  rx,
  ry,
  id,
  color = "#000000",
  opacity = 0.35,
}: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  id: string;
  color?: string;
  opacity?: number;
}) {
  return (
    <>
      <radialGradient id={id}>
        <stop offset="0%" stopColor={color} stopOpacity={opacity} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </radialGradient>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id})`} />
    </>
  );
}

/**
 * A QR code that reads as one at a glance: three finder patterns, a timing
 * row, and a fixed pseudo-random payload. Deterministic on purpose — a
 * Math.random() fill would differ between the server and client renders and
 * trip a hydration mismatch.
 */
export function QrCode({
  x,
  y,
  size,
  color = C.ink,
  bg = C.white,
}: {
  x: number;
  y: number;
  size: number;
  color?: string;
  bg?: string;
}) {
  const N = 21;
  const m = size / N;
  const finder = (fx: number, fy: number) => (
    <g key={`f${fx}-${fy}`}>
      <rect x={fx * m} y={fy * m} width={m * 7} height={m * 7} fill={color} />
      <rect
        x={(fx + 1) * m}
        y={(fy + 1) * m}
        width={m * 5}
        height={m * 5}
        fill={bg}
      />
      <rect
        x={(fx + 2) * m}
        y={(fy + 2) * m}
        width={m * 3}
        height={m * 3}
        fill={color}
      />
    </g>
  );

  const inFinder = (c: number, r: number) =>
    (c < 8 && r < 8) || (c > N - 9 && r < 8) || (c < 8 && r > N - 9);

  const cells: ReactNode[] = [];
  // A cheap deterministic hash — stable across renders, visually irregular.
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (inFinder(c, r)) continue;
      if (((c * 7 + r * 13 + ((c * r) % 5)) % 3 === 0) !== (r % 2 === 0)) {
        cells.push(
          <rect
            key={`${c}-${r}`}
            x={c * m}
            y={r * m}
            width={m}
            height={m}
            fill={color}
          />,
        );
      }
    }
  }

  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={size} height={size} fill={bg} />
      {cells}
      {finder(0, 0)}
      {finder(N - 7, 0)}
      {finder(0, N - 7)}
    </g>
  );
}

/**
 * The armchair that stands in for "a product" across the scenes. One
 * recognisable silhouette used consistently reads as the same object being
 * scanned, then previewed, then placed — which is the story the slider tells,
 * and which three unrelated stock photos could not tell.
 *
 * It is drawn at 100×118 and scaled by the caller. The parts are separated by
 * actual gaps and a cast shade rather than by outline alone, because the first
 * draft — one rounded block for the back and one for the seat — collapsed into
 * a featureless box at the size these render at.
 *
 * `variant="wire"` strokes the identical geometry. The phone screens use it so
 * the mesh on the display is visibly *the thing in front of the camera*; the
 * first draft drew unrelated triangles there, which read as a crate.
 */
export function Chair({
  x,
  y,
  scale = 1,
  variant = "solid",
  body = C.white,
  shade = C.slate200,
  legs = C.slate400,
  wire = C.blue,
}: {
  x: number;
  y: number;
  scale?: number;
  variant?: "solid" | "wire";
  body?: string;
  shade?: string;
  legs?: string;
  wire?: string;
}) {
  const BACK = "M18 4 Q18 0 24 0 L76 0 Q82 0 82 4 L86 58 Q86 64 80 64 L20 64 Q14 64 14 58 Z";
  const SEAT = "M10 62 Q10 56 17 56 L83 56 Q90 56 90 62 L92 80 Q92 88 84 88 L16 88 Q8 88 8 80 Z";
  const ARM_L = "M2 56 Q2 50 8 50 L14 50 L14 84 L8 84 Q2 84 2 78 Z";
  const ARM_R = "M98 56 Q98 50 92 50 L86 50 L86 84 L92 84 Q98 84 98 78 Z";
  const LEGS = "M18 88 L13 116 M82 88 L87 116 M30 88 L28 112 M70 88 L72 112";

  if (variant === "wire") {
    return (
      <g
        transform={`translate(${x} ${y}) scale(${scale})`}
        fill="none"
        stroke={wire}
        strokeWidth={1.6 / scale}
        strokeLinejoin="round"
      >
        <path d={BACK} />
        <path d={SEAT} />
        <path d={ARM_L} />
        <path d={ARM_R} />
        <path d={LEGS} strokeLinecap="round" />
        {/* a few spans across the volumes, so it reads as a captured mesh
            rather than an outline */}
        <g opacity={0.6}>
          <path d="M14 22 L86 22 M14 42 L86 42 M34 0 L36 64 M66 0 L64 64" />
          <path d="M8 72 L92 72 M30 56 L30 88 M70 56 L70 88" />
        </g>
      </g>
    );
  }

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d={LEGS}
        stroke={legs}
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
      <path d={ARM_L} fill={shade} />
      <path d={ARM_R} fill={shade} />
      <path d={BACK} fill={body} />
      {/* right-hand falloff, so the back reads as a curved volume */}
      <path
        d="M66 0 L76 0 Q82 0 82 4 L86 58 Q86 64 80 64 L68 64 Z"
        fill={shade}
        opacity={0.5}
      />
      <path d={SEAT} fill={body} />
      {/* the shadow the back casts onto the cushion — this is what actually
          separates the two blocks at small sizes */}
      <path d="M14 56 L86 56 L87 64 L13 64 Z" fill={shade} opacity={0.85} />
      <path
        d="M78 56 L83 56 Q90 56 90 62 L92 80 Q92 88 84 88 L74 88 Z"
        fill={shade}
        opacity={0.45}
      />
    </g>
  );
}
