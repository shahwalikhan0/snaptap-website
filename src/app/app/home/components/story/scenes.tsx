/**
 * The drawings the story is made of: the room (in two palettes), its
 * perspective floor and the round table. Pure SVG, no state — see
 * LifecycleStory.tsx for how they are placed and moved.
 */

import type { CSSProperties } from "react";

/** Illustration colours (like visuals/primitives.tsx: inline styles need literals). */
export const K = {
  bezel: "#0b0d12",
  appDark: "#121418",
  appCard: "#1d2026",
  appLine: "#2a2e36",
  appText: "#f3f4f6",
  appMuted: "#9aa1ad",
  green: "#22c55e",
  red: "#ef4444",
  orange: "#f59e0b",
  violet: "#818cf8",
  brand: "#00a8de",
  concrete0: "#77746f",
  concrete1: "#4b4945",
  concrete2: "#25241f",
  wall0: "#efe9e0",
  wall1: "#e2dace",
  floor0: "#c9a57a",
  floor1: "#b48f63",
} as const;

/** Screen-shaped SVG viewBox: the phone screen is ~0.47 wide per unit tall. */
export const SCREEN_VB = { w: 100, h: 213 };
export const f2 = (n: number) => n.toFixed(2);

/**
 * A floor in one-point perspective, drawn flat in SVG. (A CSS 3D plane needs
 * its perspective tuned per screen size and folds back past the camera at
 * steep angles — which is how the first version painted planks on the wall.)
 * Lines run from the bottom edge towards a vanishing point and stop at the
 * horizon; cross lines get closer together towards the horizon.
 */
export function PerspectiveFloor({
  w = SCREEN_VB.w,
  h = SCREEN_VB.h,
  horizon,
  vanishY,
  lines,
  spread,
  cross,
  stroke,
  strokeWidth,
}: {
  w?: number;
  h?: number;
  horizon: number;
  vanishY: number;
  lines: number;
  spread: number;
  cross: number;
  stroke: string;
  strokeWidth: number;
}) {
  const vx = w / 2;
  const t = (horizon - vanishY) / (h - vanishY);
  const out = [];
  for (let i = 0; i <= lines; i++) {
    const xb = vx + (i / lines - 0.5) * spread;
    const xh = vx + (xb - vx) * t;
    out.push(<line key={`r${i}`} x1={f2(xh)} y1={f2(horizon)} x2={f2(xb)} y2={f2(h)} />);
  }
  for (let k = 1; k <= cross; k++) {
    const y = horizon + (h - horizon) * (k / cross) ** 1.8;
    out.push(<line key={`c${k}`} x1={f2(-w)} y1={f2(y)} x2={f2(2 * w)} y2={f2(y)} />);
  }
  return (
    <g stroke={stroke} strokeWidth={strokeWidth} fill="none">
      {out}
    </g>
  );
}

export type RoomPalette = {
  table0: string;
  table1: string;
  tableLeg: string;
  wall0: string;
  wall1: string;
  floor0: string;
  floor1: string;
  art0: string;
  art1: string;
  skirting: string;
};

/** The brand's own space, where the product is scanned. */
export const ROOM_STUDIO: RoomPalette = {
  wall0: K.wall0,
  wall1: K.wall1,
  floor0: K.floor0,
  floor1: K.floor1,
  art0: "#9cc9d8",
  art1: "#e6d7b8",
  skirting: "#f8f5f0",
  table0: "#d8b98d",
  table1: "#b5905f",
  tableLeg: "#8d6c45",
};

/**
 * Somebody else's living room, at the end of the story. Deliberately cooler
 * and greyer than the studio: by this point the product has left the brand and
 * is standing on a stranger's floor, and the whole point lands harder if that
 * room is visibly not the one it was scanned in.
 */
export const ROOM_CUSTOMER: RoomPalette = {
  wall0: "#eceff5",
  wall1: "#d8dfe9",
  floor0: "#b3a99c",
  floor1: "#978c7e",
  art0: "#c9b7d8",
  art1: "#d8e2ea",
  skirting: "#f4f6fa",
  // Pale oak: light enough to read against the grey floor, so the empty top
  // is unmistakably empty.
  table0: "#e4d9c6",
  table1: "#c2b199",
  tableLeg: "#9a8a72",
};

/**
 * A table, drawn in a 200x100 box. Used twice and ONLY twice: once inside the
 * phone's AR screen with the product standing on it, and once on the stage as
 * the real table in front of the customer, which is bare. That contrast is the
 * whole point of the AR section — the product is not in the room, it is only
 * in the phone — so the two drawings must read as the same piece of furniture.
 */
export const TABLE_VB = { w: 200, h: 100 };
/** Where the top's front edge sits in that box, as a fraction of its height. */
export const TABLE_FRONT_EDGE = 0.4; // = (cy + ry) / TABLE_VB.h in TableScene
/** The top ellipse's width, as a fraction of the box — i.e. 2*rx / TABLE_VB.w. */
export const TABLE_TOP_SPAN = 0.76;

export function TableScene({ id, palette }: { id: string; palette: RoomPalette }) {
  // The top is an ellipse because it is a circle seen from slightly above —
  // its lowest point is TABLE_FRONT_EDGE of the box height, which is the
  // contract the alignment in computeGeo depends on. Do not move it without
  // moving TABLE_FRONT_EDGE to match.
  const cx = 100;
  const cy = 22;
  const rx = 76;
  const ry = 18;
  return (
    <svg x={0} y={0} viewBox={`0 0 ${TABLE_VB.w} ${TABLE_VB.h}`} className="size-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`${id}-top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette.table0} />
          <stop offset="1" stopColor={palette.table1} />
        </linearGradient>
      </defs>
      {/* Pedestal: a column off a round foot. Drawn first, so the top covers
          where it meets the underside. */}
      <ellipse cx={cx} cy={86} rx={38} ry={9} fill={palette.tableLeg} />
      <path d={`M${cx - 13} 34 L${cx + 13} 34 L${cx + 9} 84 L${cx - 9} 84 Z`} fill={palette.table1} />
      {/* The top's thickness: the same ellipse dropped by the rim, so the
          front edge reads as a solid slab rather than a sheet. */}
      <ellipse cx={cx} cy={cy + 5} rx={rx} ry={ry} fill={palette.tableLeg} />
      <rect x={cx - rx} y={cy} width={rx * 2} height={5} fill={palette.tableLeg} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id}-top)`} />
      {/* A touch of sheen across the top, so it reads as a surface. */}
      <ellipse cx={cx - rx * 0.26} cy={cy - ry * 0.3} rx={rx * 0.42} ry={ry * 0.4} fill="#fff" opacity="0.16" />
    </svg>
  );
}

/**
 * The room the whole story happens in: the product stands in it while it is
 * scanned, the phone's camera sees it, and the customer's phone shows the
 * product placed back into it. One drawing, so all three views agree.
 * `id` keeps gradient ids unique per instance, `palette` which room it is.
 */
export function RoomScene({
  id,
  w,
  h,
  horizon,
  art = true,
  artClassName,
  floorRef,
  palette = ROOM_STUDIO,
  table,
}: {
  id: string;
  w: number;
  h: number;
  horizon: number;
  art?: boolean;
  /** Extra classes for the wall art, e.g. to drop it where captions sit over the wall. */
  artClassName?: string;
  floorRef?: (el: SVGGElement | null) => void;
  palette?: RoomPalette;
  /** Draw a table: `y` is its top's front edge as a fraction of the room's
   *  height, `w` its width as a fraction of the room's width. */
  table?: { y: number; w: number };
}) {
  const vanishY = horizon - (h - horizon) * 0.5;
  return (
    <svg className="absolute inset-0 size-full" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette.wall0} />
          <stop offset="1" stopColor={palette.wall1} />
        </linearGradient>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette.floor1} />
          <stop offset="1" stopColor={palette.floor0} />
        </linearGradient>
        <linearGradient id={`${id}-art`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={palette.art0} />
          <stop offset="1" stopColor={palette.art1} />
        </linearGradient>
        <radialGradient id={`${id}-light`} cx="0.85" cy="0.15" r="0.7">
          <stop offset="0" stopColor="white" stopOpacity="0.5" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={w} height={horizon} fill={`url(#${id}-wall)`} />
      {art && (
        <rect
          className={artClassName}
          x={f2(w * 0.2)}
          y={f2(horizon * 0.3)}
          width={f2(w * 0.3)}
          height={f2(horizon * 0.23)}
          fill={`url(#${id}-art)`}
          stroke="#3b3a36"
          strokeWidth={f2(w * 0.014)}
        />
      )}
      <rect y={horizon} width={w} height={h - horizon} fill={`url(#${id}-floor)`} />
      <g ref={floorRef}>
        <PerspectiveFloor
          w={w}
          h={h}
          horizon={horizon}
          vanishY={vanishY}
          lines={44}
          spread={w * 6.6}
          cross={0}
          stroke={palette.floor1}
          strokeWidth={w * 0.006}
        />
      </g>
      <rect y={f2(horizon - w * 0.03)} width={w} height={f2(w * 0.03)} fill={palette.skirting} />
      {table && (
        <svg
          x={f2((w - w * table.w) / 2)}
          y={f2(h * table.y - w * table.w * (TABLE_VB.h / TABLE_VB.w) * TABLE_FRONT_EDGE)}
          width={f2(w * table.w)}
          height={f2(w * table.w * (TABLE_VB.h / TABLE_VB.w))}
          overflow="visible"
        >
          <TableScene id={`${id}-table`} palette={palette} />
        </svg>
      )}
      <rect width={w} height={h} fill={`url(#${id}-light)`} />
    </svg>
  );
}

/**
 * Edge fade for a room: fully opaque through the middle, gone by every side, so
 * the room melts into the page instead of sitting in a card with a visible
 * border. This is a property of the drawing, NOT of scroll position — it does
 * not animate; the room simply never has hard edges.
 *
 * Two inset linear gradients, intersected — NOT a radial one. A radial gradient
 * fades by distance from the centre, and a corner is sqrt(2) further out than
 * the middle of an edge, so corners vanish while the sides are still solid.
 * Worse, `ellipse 70% 74%` sizes its radii against the box's full width and
 * height, so the horizontal radius came to ~1.4x the half-width and the sides
 * barely faded at all. Fading each axis independently makes the inset even all
 * the way round, which is what a soft-edged image needs.
 *
 * Corners are still marginally softer than the sides, because `intersect`
 * multiplies the two alphas and a corner is inside both fade bands. That is
 * the look we want and it is nothing like the radial falloff it replaces.
 */
export const ROOM_FADE =
  "linear-gradient(to right, transparent 0%, #000 20%, #000 80%, transparent 100%), " +
  "linear-gradient(to bottom, transparent 0%, #000 20%, #000 80%, transparent 100%)";

/** Spread into a style prop; `intersect` needs the -webkit- pair for Safari. */
export const ROOM_MASK: CSSProperties = {
  maskImage: ROOM_FADE,
  WebkitMaskImage: ROOM_FADE,
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
};
