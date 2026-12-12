/**
 * The story's timeline and layout: where every scene sits for a given viewport,
 * and the small maths the frame function is written in. Pure functions only —
 * nothing here touches the DOM.
 */

import { TABLE_FRONT_EDGE, TABLE_TOP_SPAN, TABLE_VB } from "./scenes";

// ── stage timeline (scroll progress) ─────────────────────────────────────────
export const T = {
  intro: [0, 0.07],
  scan: [0.09, 0.35],
  process: [0.36, 0.62],
  review: [0.62, 0.71],
  share: [0.71, 0.8],
  ar: [0.8, 0.95],
  outro: [0.955, 1],
} as const;

// ── math ─────────────────────────────────────────────────────────────────────
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ss = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const ease = (t: number) => t * t * (3 - 2 * t);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 1 inside [a, b], ramping over `edge` at both ends. */
export const windowed = (p: number, a: number, b: number, edge = 0.015) =>
  ss(p, a - edge, a + edge) * (1 - ss(p, b - edge, b + edge));

export type Rect = { x: number; y: number; w: number; h: number };
export const lerpRect = (r1: Rect, r2: Rect, t: number): Rect => ({
  x: mix(r1.x, r2.x, t),
  y: mix(r1.y, r2.y, t),
  w: mix(r1.w, r2.w, t),
  h: mix(r1.h, r2.h, t),
});

export type Geo = {
  vw: number;
  vh: number;
  desktop: boolean;
  pw: number;
  ph: number;
  bezel: number;
  rest: { x: number; y: number };
  side: { x: number; y: number };
  sideScale: number;
  proc: Rect;
  /** The "real world" panel shown while scanning: a room with the product in it. */
  world: Rect;
  /** Where the product stands in that room (its own viewer box). */
  worldShoe: Rect;
  /** The customer's room, behind the phone during the AR section. */
  arRoom: Rect;
  /** The real table in the customer's room — bare; the product is only in the phone. */
  arTable: Rect;
  /** Where the phone's left edge sits during AR: held aside, clear of the table. */
  arPhoneX: number;
  /** The phone's path around the product while scanning. */
  orbit: { cx: number; cy: number; rx: number; ry: number; scale: number };
  /** Horizontal shift that moves the whole visual from the right half to the left. */
  mirrorDx: number;
};

/**
 * Where the visual's centre sits on desktop, as a fraction of the width, when
 * it is on the right-hand half. On the left half it is the mirror image,
 * `1 - VISUAL_CX` — see `mirrorDx`.
 */
export const VISUAL_CX = 0.66;

/**
 * @param top  Height of whatever floats over the top of the stage (the site's
 *   fixed navbar). Everything is laid out in the band below it, so the phone
 *   never tucks under the bar; `vh` itself still drives the intro's rise.
 */
export function computeGeo(vw: number, vh: number, top = 0): Geo {
  const desktop = vw >= 1024;
  // The band the scene actually has: below the navbar.
  const H = vh - top;
  const ph = Math.min(desktop ? 640 : 520, H * (desktop ? 0.76 : 0.56));
  const pw = ph * 0.49;
  const cx = desktop ? vw * VISUAL_CX : vw / 2;
  const cy = top + (desktop ? H * 0.52 : H * 0.62);
  const rest = { x: cx - pw / 2, y: cy - ph / 2 };
  const sideScale = desktop ? 0.82 : 0.9;
  const procW = desktop ? Math.min(420, vw * 0.27) : Math.min(vw * 0.84, 360);
  const procH = Math.min(procW * 1.12, desktop ? H * 0.62 : H * 0.46);
  const gap = desktop ? 40 : 0;
  const pairW = pw * sideScale + gap + procW;
  const side = desktop
    ? { x: cx - pairW / 2 - (pw - pw * sideScale) / 2, y: rest.y }
    : rest;
  const proc: Rect = desktop
    ? { x: cx - pairW / 2 + pw * sideScale + gap, y: cy - procH / 2 - 18, w: procW, h: procH }
    : { x: cx - procW / 2, y: cy - procH / 2 - 10, w: procW, h: procH };
  const worldW = desktop ? Math.min(720, vw * 0.5) : vw * 0.94;
  const worldH = desktop ? Math.min(H * 0.74, worldW * 0.92) : Math.min(H * 0.52, worldW * 1.15);
  const world: Rect = { x: cx - worldW / 2, y: cy - worldH / 2, w: worldW, h: worldH };
  const worldShoe: Rect = {
    x: cx - worldW * 0.37,
    y: world.y + worldH * 0.3,
    w: worldW * 0.74,
    h: worldH * 0.54,
  };
  // The customer's room, behind the phone at the end. Deliberately bigger than
  // `world` and centred on the phone's rest position: the phone is held up IN
  // this room rather than pointed at it from outside, so the room has to
  // comfortably outgrow the phone (ph) instead of being a panel beside it.
  // Width is bounded by the copy column on the left, not by taste: at 1440 a
  // 0.62vw room overlapped the AR body text by ~22px. Keep it clear of that.
  const arW = desktop ? Math.min(860, vw * 0.53) : vw * 0.96;
  const arH = desktop
    ? Math.min(H * 0.95, Math.max(ph * 1.18, arW * 0.78))
    : Math.min(H * 0.72, arW * 1.25);
  const arRoom: Rect = { x: cx - arW / 2, y: cy - arH / 2, w: arW, h: arH };
  // The real table, lined up with the one on the phone's screen. During AR the
  // phone is at rest, unrotated and unscaled, so its screen rect is static and
  // this can be solved once per resize instead of every frame.
  const bez = pw * 0.04;
  const restScreenH = ph - bez * 2;
  const tableLine = rest.y + ph / 2 - restScreenH / 2 + restScreenH * TABLE_SCREEN_Y;
  // The phone is held left; the table stands in whatever room is left to its
  // right. Deriving the table from the phone's edge rather than from the room
  // keeps the gap between them honest at any size — pw follows vh while the
  // room follows vw, so anything room-relative drifts out of step with the
  // phone standing in front of it.
  // Phones too: the phone held left, the table clear to its right. It used
  // to stand centred over the table on phones, which hid all but the table's
  // edges; there IS room for both side by side once the phone moves left.
  const arPhoneCx = Math.max(cx + pw * AR_PHONE_SHIFT, arRoom.x + arW * 0.05 + pw / 2);
  const tblGap = arW * AR_TABLE_GAP;
  // Stop short of the room's edge fade, or the table dissolves at one end.
  const roomSolidRight = arRoom.x + arW * 0.84;
  const tblTop = clamp(roomSolidRight - (arPhoneCx + pw / 2) - tblGap, pw * 0.52, pw * 0.8);
  const tblW = tblTop / TABLE_TOP_SPAN;
  const tblH = tblW * (TABLE_VB.h / TABLE_VB.w);
  const tblCentre = arPhoneCx + pw / 2 + tblGap + tblTop / 2;
  const arTable: Rect = {
    x: tblCentre - tblW / 2,
    y: tableLine - tblH * TABLE_FRONT_EDGE,
    w: tblW,
    h: tblH,
  };
  const orbit = {
    cx,
    cy: worldShoe.y + worldShoe.h * 0.5,
    rx: worldW * (desktop ? 0.38 : 0.36),
    ry: worldH * 0.11,
    scale: desktop ? 0.42 : 0.38,
  };
  // Every scene is laid out ONCE, on the right-hand half. Putting it on the
  // left is a single horizontal shift of the whole visual layer, by the
  // distance between cx and its mirror image. Every scene is either symmetric
  // about cx or bounded by the copy column, which mirrors with it, so nothing
  // inside a scene needs re-solving per side — and the shift can be animated
  // as one transform while the scene inside it keeps doing what it does.
  const mirrorDx = desktop ? vw - 2 * cx : 0;
  return { vw, vh, desktop, pw, ph, bezel: pw * 0.04, rest, side, sideScale, proc, world, worldShoe, arRoom, arTable, arPhoneX: arPhoneCx - pw / 2, orbit, mirrorDx };
}

/**
 * The phone's thickness, as a fraction of its width. A real handset is about
 * 0.11; this is a shade more so the side still reads at orbit scale. Without
 * the side faces the phone is two flat planes and collapses to a line when the
 * walk turns it edge-on, which looked like a sheet of paper rather than a
 * phone.
 */
export const PHONE_DEPTH = 0.13;
/**
 * Where the table's top sits on the phone's AR screen, as a fraction of the
 * screen's height. The REAL table's position is solved from this (see
 * computeGeo), not guessed — they are one table, so one of them has to be
 * derived from the other or they drift apart at every viewport size.
 */
export const TABLE_SCREEN_Y = 0.64;
/**
 * How far above its box's bottom edge the model's visible base sits, as a
 * fraction of the box height — model-viewer pads the model to fit. Measured
 * from the rendered page at 1440x900; it is a property of how the model is
 * framed, so it holds at every size.
 */
export const MODEL_BASE_INSET = 0.165;
/**
 * In the AR section the phone is held LEFT and the bare table stands clear to
 * its RIGHT, with a gap, so each reads whole. Holding the phone over the table
 * meant the phone covered most of it and the table stopped reading as a table
 * at all. A fraction of the phone's own width, clamped so the phone cannot
 * back into the copy column.
 */
export const AR_PHONE_SHIFT = -0.52;
/** Between the phone's right edge and the table, as a fraction of the room. */
export const AR_TABLE_GAP = 0.05;

/**
 * The AR hold. A phone pointed at something on a table is not merely yawed —
 * it is pitched down over it and rolled in the hand. Yaw alone just turns a
 * flat card, which is what the earlier -15deg looked like. These three are
 * applied as one spin (rotateZ rotateX rotateY) to the shell, to all four of
 * its faces and to the camera view, so the whole thing moves as one body.
 *
 * Kept gentle, and with no roll: the screen is what this chapter is about
 * (the product is only on it), and people hold a phone upright in AR. The
 * earlier -22/15/-7 leaned it like it was falling, slanted the floor line
 * on its screen, and its taller outline crowded the caption on phones.
 */
export const AR_PHONE_YAW = -12;
export const AR_PHONE_PITCH = 6;
export const AR_PHONE_ROLL = 0;

/**
 * The phone's thickness is built by stacking copies of the SHELL'S OWN OUTLINE
 * back through the body's depth, not by standing flat slabs at its sides.
 *
 * Side slabs were tried twice and fail for a reason no amount of positioning
 * fixes: a slab is a rectangle, the shell is a rounded rectangle, so the slab's
 * square corners poke past the shell's curves and it reads as a separate blade
 * stuck to the edge. (They were correctly placed — tinting one magenta showed
 * it flush against the shell the whole way down.) Extruding the real outline
 * makes the silhouette right at every angle by construction, including the
 * bottom edge that a pitched phone shows.
 *
 * Each slice is the same box as the shell at the same position, so they all
 * share one perspective origin — `perspective()` as a transform FUNCTION takes
 * its vanishing point from each element's own transform-origin, so differently
 * sized boxes get projected from different viewpoints and drift apart.
 */
export const PHONE_SLICES = 12;
/** Nearest the screen, and deepest: a soft shading across the body's edge. */
export const SLICE_NEAR = [28, 33, 41];
export const SLICE_FAR = [5, 7, 10];
export const sliceColour = (i: number) => {
  const t = PHONE_SLICES < 2 ? 1 : i / (PHONE_SLICES - 1);
  const c = SLICE_NEAR.map((n, k) => Math.round(n + (SLICE_FAR[k] - n) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
};

/** The shell's corner radius, as a fraction of pw. Matches `u(16)` on the front. */
export const SHELL_RADIUS = 0.16;

/** The phone's screen in stage coordinates, for a phone at (x, y) scaled about its centre. */
export function screenRect(g: Geo, x: number, y: number, s: number): Rect {
  const w = (g.pw - 2 * g.bezel) * s;
  const h = (g.ph - 2 * g.bezel) * s;
  return { x: x + g.pw / 2 - w / 2, y: y + g.ph / 2 - h / 2, w, h };
}

// ── which half each chapter uses ─────────────────────────────────────────────
export const CHAPTERS = ["intro", "scan", "process", "review", "share", "ar", "useCases", "features"] as const;
export type Chapter = (typeof CHAPTERS)[number];

/**
 * Where each chapter's TEXT sits on desktop, in reading terms: `true` is the
 * side a reader starts from (left in English, right in Arabic), and the visual
 * takes the other half. Alternating is what stops the section reading as a
 * caption column glued to one side for eight screens; it is the same zig-zag
 * a feature list uses, done inside one pinned stage.
 *
 * Defined by reading direction rather than as left/right so Arabic gets the
 * zig-zag starting from ITS start side. Only this macro layout follows the
 * language: the scenes themselves are pictures of physical things — a walk
 * around a shoe, a phone held beside a table — and are never mirrored.
 */
export const TEXT_AT_START: Record<Chapter, boolean> = {
  intro: true,
  scan: true,
  process: false,
  review: true,
  share: false,
  ar: true,
  useCases: false,
  features: true,
};

/**
 * When the phone scene crosses to the other half. Each crossing is laid over a
 * move the scene was already making — the phone leaving its orbit for the
 * processing stage, the model flying back into the phone, the phone rising
 * into the AR hold — so it reads as part of that motion, not as a separate
 * slide. Times are on the journey's timeline (T). The last two chapters have
 * no crossing: the phone fades out and their cards are laid out on their own
 * half directly.
 */
const SIDE_SWAPS: { from: Chapter; to: Chapter; at: readonly [number, number] }[] = [
  { from: "scan", to: "process", at: [0.355, 0.39] },
  { from: "process", to: "review", at: [0.6, 0.64] },
  { from: "review", to: "share", at: [0.7, 0.726] },
  { from: "share", to: "ar", at: [0.785, 0.822] },
];

/** 0 = the phone scene is on the right-hand half, 1 = on the left; `p` on T. */
export function visualOnLeft(p: number, rtl: boolean): number {
  const left = (k: Chapter) => Number(TEXT_AT_START[k] === rtl);
  let v = left("intro");
  for (const s of SIDE_SWAPS) v += (left(s.to) - left(s.from)) * ease(ss(p, s.at[0], s.at[1]));
  return v;
}

// ── scroll → timeline ────────────────────────────────────────────────────────
/**
 * How much scroll one unit of the journey's timeline (T) takes, and how much
 * each side swap takes on its own. The swaps used to play at the timeline's
 * normal rate, which gave them 0.026–0.04 of it — 20–30% of a screen of
 * scrolling, two wheel notches, so the phone shot across the page. Each swap
 * now gets its own SWAP_VH of scroll, whatever its length on T, and nothing
 * else changes pace: scroll is mapped onto T piecewise, slowed only inside the
 * swap windows.
 */
const VH_PER_T = 750;
const SWAP_VH = 80;
/** "Who it's for" and "Features", after the journey. */
const TAIL_VH = 330;

/** (scroll in vh, T) knots, linear between. */
const KNOTS: readonly (readonly [number, number])[] = (() => {
  const k: [number, number][] = [[0, 0]];
  let vh = 0;
  let t = 0;
  for (const { at } of SIDE_SWAPS) {
    vh += (at[0] - t) * VH_PER_T;
    k.push([vh, at[0]]);
    vh += SWAP_VH;
    k.push([vh, at[1]]);
    t = at[1];
  }
  k.push([vh + (1 - t) * VH_PER_T, 1]);
  return k;
})();
const STORY_VH = KNOTS[KNOTS.length - 1][0];

/** The section's height: its scroll, plus the one screen the sticky stage fills. */
export const SECTION_VH = Math.round(STORY_VH + TAIL_VH + 100);
/** The share of the section's scroll the journey plays over; the closing chapters take the rest. */
export const STORY_SPAN = STORY_VH / (STORY_VH + TAIL_VH);

function piecewise(x: number, from: 0 | 1, to: 0 | 1): number {
  for (let i = 1; i < KNOTS.length; i++) {
    const [a, b] = [KNOTS[i - 1], KNOTS[i]];
    if (x <= b[from] || i === KNOTS.length - 1) return mix(a[to], b[to], clamp((x - a[from]) / (b[from] - a[from])));
  }
  return x;
}
/** Journey progress on T, for `u` = the share of the journey's scroll that has passed. */
export const storyT = (u: number) => piecewise(clamp(u) * STORY_VH, 0, 1);
/** Whole-section progress for a point on T. */
const fromStory = (t: number) => (piecewise(t, 1, 0) / STORY_VH) * STORY_SPAN;
/** Whole-section progress for a point in the closing part (0..1). */
const fromTail = (q: number) => STORY_SPAN + q * (1 - STORY_SPAN);

// ── captions ─────────────────────────────────────────────────────────────────
/**
 * How visible each chapter's text is: `p` on the journey's timeline (T), `tail`
 * through the closing part.
 *
 * Where the phone crosses sides, the hand-over is tied to that crossing: the
 * old text sits on the side the phone is heading for, so it is gone before
 * the phone arrives; the new text sits on the side the phone is leaving, so
 * it waits until the phone has left. Neither is up while the phone passes
 * through the middle: at narrower desktop widths it covers part of both
 * columns there, and the captions sit above the scene.
 */
export function chapterOpacity(key: Chapter, p: number, tail: number): number {
  const into = (k: Chapter) => {
    const s = SIDE_SWAPS.find((w) => w.to === k);
    if (!s) return null;
    const len = s.at[1] - s.at[0];
    return { in: ss(p, s.at[0] + 0.58 * len, s.at[1]), out: 1 - ss(p, s.at[0], s.at[0] + 0.42 * len) };
  };
  const fadeIn = (k: Chapter) => into(k)?.in ?? ss(p, T[k as keyof typeof T][0] - 0.012, T[k as keyof typeof T][0] + 0.012);
  const fadeOut = (k: Chapter) => {
    const next = CHAPTERS[CHAPTERS.indexOf(k) + 1];
    return next ? (into(next)?.out ?? 1) : 1;
  };
  switch (key) {
    case "intro":
      return 1 - ss(p, 0.055, 0.08);
    case "ar":
      // Held while the phone comes back from the AR hold and fades (tail
      // 0..0.06), so there is always something to read; it hands over to
      // "Who it's for" once the phone has gone.
      return fadeIn("ar") * (1 - ss(tail, 0.06, 0.1));
    case "useCases":
      return ss(tail, 0.07, 0.12) * (1 - ss(tail, 0.48, 0.53));
    case "features":
      return ss(tail, 0.5, 0.56);
    default:
      return fadeIn(key) * fadeOut(key);
  }
}

/** Where the rail's chapter buttons land (whole-section progress): once each chapter's text is fully in. */
export const JUMP_TO: Record<Exclude<Chapter, "intro">, number> = {
  scan: fromStory(0.12),
  process: fromStory(0.4),
  review: fromStory(0.645),
  share: fromStory(0.735),
  ar: fromStory(0.85),
  useCases: fromTail(0.25),
  features: fromTail(0.85),
};
