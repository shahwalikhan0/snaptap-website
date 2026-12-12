"use client";

/**
 * "How it works" on the home page: one product's life in SnapTap — scan on the
 * iPhone → processing → review → share → AR on a customer's phone — told as a
 * scroll-scrubbed scene (the pattern Apple's product pages use: a tall section
 * with a sticky viewport, every frame a pure function of scroll).
 *
 * How it is built, and why:
 * - ONE <model-viewer> with the real scanned model the site already ships.
 *   It moves between the phone screen, the processing stage and the AR room;
 *   only its box and camera orbit change. Several viewers would each load the
 *   model and fight over the GPU.
 * - framer-motion's useScroll gives progress 0..1; `render(p)` writes styles
 *   straight to elements. No React state per frame, so scrubbing stays at the
 *   display's frame rate instead of re-rendering the tree 60 times a second.
 * - The processing stage is made from the model itself, not stock art:
 *   the "photos" are real snapshots taken while you scroll through the scan,
 *   and the point cloud / wireframe are sampled from a render of the model.
 *   The "mesh" stage is the same render in grayscale; texturing brings the
 *   colour back with a sweep. Cheap, and it always matches whatever model is
 *   loaded.
 * - On desktop the text and the visual swap halves from chapter to chapter
 *   (TEXT_AT_START in geometry.ts). Every scene is laid out once, on the right;
 *   the whole visual layer is shifted as one transform to put it on the left.
 * - Scrolling is never hijacked: the stage is `position: sticky` and the page
 *   scrolls at its own speed. NN/g's scrolljacking findings are about changed
 *   scroll speed; what remains of the cost — length — is answered by the
 *   rail, whose chapters are buttons, and a skip link.
 * - Visitors who ask for reduced motion get StepsSection instead (main-screen).
 */

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { Icon } from "@iconify/react";
import { useLocale, useTranslations } from "next-intl";
import { API_URL } from "@/app/utils/site";
import { cn } from "@/app/utils/cn";
import { dirOf } from "@/i18n/config";
import { useFormat } from "@/app/hooks/useFormat";
import { QrCode } from "@/app/app/components/visuals/primitives";
import { BusinessVisual, MenuVisual, RoomVisual } from "@/app/app/components/visuals/CardScenes";
import { ButtonLink } from "@/app/app/components/ui";
import "@/app/utils/modelViewerSetup";
import {
  AR_PHONE_PITCH,
  AR_PHONE_ROLL,
  AR_PHONE_YAW,
  CHAPTERS,
  JUMP_TO,
  MODEL_BASE_INSET,
  PHONE_DEPTH,
  PHONE_SLICES,
  SECTION_VH,
  SHELL_RADIUS,
  STORY_SPAN,
  chapterOpacity,
  storyT,
  T,
  TABLE_SCREEN_Y,
  TEXT_AT_START,
  clamp,
  computeGeo,
  ease,
  lerpRect,
  mix,
  screenRect,
  sliceColour,
  ss,
  visualOnLeft,
  windowed,
  type Geo,
  type Rect,
} from "./geometry";
import { K, ROOM_CUSTOMER, ROOM_MASK, RoomScene, SCREEN_VB, TableScene, f2 } from "./scenes";

const MODEL_SRC = "/assets/models/shoe-model.glb";
const TOTAL_PHOTOS = 120;
const SNAP_SLOTS = 8;
const DIAL_TICKS = 72;
const PROCESS_ORBIT = "35deg 72deg auto";
const API_HOST = (() => {
  try {
    return new URL(API_URL).host;
  } catch {
    return "";
  }
})();

/**
 * The site's navbar is fixed and floats over the top of the page (pt-3/pt-4 +
 * h-14), so it covers the top of the sticky stage. The scene is laid out in
 * the band below it; these are its height plus a little air.
 */
const NAV_INSET = { sm: 80, xs: 76 };

const STEPS = ["scan", "process", "review", "share", "ar", "useCases", "features"] as const;

/** "Who it's for" — the same three cases, and pictures, the old section had. */
const CASES = [
  { key: "stores", Visual: BusinessVisual },
  { key: "restaurants", Visual: MenuVisual },
  { key: "furniture", Visual: RoomVisual },
] as const;

/** Only what the product does today (see the old FeaturesSection). */
const FEATURES = [
  { icon: "solar:ruler-angular-linear", key: "scale" },
  { icon: "solar:smartphone-2-linear", key: "noApp" },
  { icon: "solar:qr-code-linear", key: "qr" },
  { icon: "solar:link-round-linear", key: "share" },
  { icon: "solar:widget-5-linear", key: "dashboard" },
  { icon: "solar:chart-2-linear", key: "insights" },
] as const;

const HERO_PROOF = ["noApp", "platforms", "qrEveryProduct"] as const;

/**
 * The stage's soft brand glows, drawn as a radial gradient. They used to be
 * blur-3xl circles: a 36rem blur filter is cheap to look at and expensive to
 * composite on a phone GPU, under a scene that repaints every scroll frame.
 */
const GLOW = (pct: number) =>
  `radial-gradient(closest-side, color-mix(in srgb, var(--color-brand) ${pct}%, transparent), transparent)`;

/** Fewer cloud points on touch screens: the canvas is smaller and the CPU slower. */
const CLOUD_SAMPLES = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches ? 4500 : 9000;

const PROCESS_PHASES = [
  { at: 0, key: "photos" },
  { at: 0.2, key: "cloud" },
  { at: 0.48, key: "mesh" },
  { at: 0.7, key: "texture" },
  { at: 0.92, key: "export" },
] as const;

/**
 * The highest pixel density the story's 3D viewers render at. model-viewer
 * always renders at the screen's full devicePixelRatio — 2.6-3.5 on most
 * phones — and re-renders on every scroll frame of the scan and AR beats,
 * which made it the heaviest thing left on a phone. The shoe is small on
 * screen; above ~1.75x the extra pixels are not visible, only paid for.
 */
const MV_MAX_DPR = 1.75;

/**
 * Lays a viewer out at `k` of its box and scales it back up, so it renders
 * k² as many pixels while filling the same space. model-viewer sizes its
 * render from the element's layout size, which a CSS transform doesn't
 * change. k = 1 (no change) on screens at or under MV_MAX_DPR.
 */
const mvFit = (k: number) =>
  k < 1
    ? { width: `${k * 100}%`, height: `${k * 100}%`, transform: `scale(${1 / k})`, transformOrigin: "0 0" }
    : { width: "100%", height: "100%" };

type ModelViewerEl = HTMLElement & {
  cameraOrbit: string;
  jumpCameraToGoal: () => void;
  toDataURL: (type?: string, quality?: number) => string;
  toBlob: (options?: { mimeType?: string; qualityArgument?: number }) => Promise<Blob>;
  loaded?: boolean;
};

type CloudPoint = { tx: number; ty: number; sx: number; sy: number; c: string; g: string; d: number };
/** Points grouped by fill colour, so a frame sets fillStyle once per colour, not per point. */
type Buckets = [string, CloudPoint[]][];
const bucket = (pts: CloudPoint[], key: "c" | "g"): Buckets => {
  const m = new Map<string, CloudPoint[]>();
  for (const pt of pts) {
    const list = m.get(pt[key]);
    if (list) list.push(pt);
    else m.set(pt[key], [pt]);
  }
  return [...m];
};

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

/**
 * Where an element ends, in its stage's px. offset*, not getBoundingClientRect:
 * the captions' fades add a translate that must not count.
 */
function bottomIn(stage: HTMLElement, el: HTMLElement): number {
  let y = el.offsetHeight;
  for (let e: HTMLElement | null = el; e && e !== stage; e = e.offsetParent as HTMLElement | null) y += e.offsetTop;
  return y;
}

/** The scan room's SVG: drawn with preserveAspectRatio slice, so its horizon
 *  on screen follows from these and the room's box. */
const WORLD_VB = { w: 160, h: 140, horizon: 66 };

/**
 * Safari on iPhone fails to repaint text it fades out when the text shares a
 * paint layer with the stage's 3D layers: the hero and the use-case cards
 * stayed on screen, in slices, under later chapters. Each caption and card
 * gets its own compositing layer, so its fade is a compositor opacity change
 * with nothing to repaint.
 */
const OWN_LAYER = "[will-change:opacity,transform]";

/** The product's angle in the room, as the viewer sees it. */
const WORLD_THETA = -30;

export function LifecycleStory() {
  const tr = useTranslations("home.story");
  const th = useTranslations("home.hero");
  const tu = useTranslations("home.useCases");
  const tf = useTranslations("home.features");
  const fmt = useFormat();
  const rtl = dirOf(useLocale()) === "rtl";
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  /** Everything that is picture rather than text: slides between halves as one. */
  const sceneRef = useRef<HTMLDivElement>(null);
  const caseRefs = useRef<(HTMLLIElement | null)[]>([]);
  const featureRefs = useRef<(HTMLDivElement | null)[]>([]);
  const phoneBackRef = useRef<HTMLDivElement>(null);
  const phoneFrontRef = useRef<HTMLDivElement>(null);
  const modelBoxRef = useRef<HTMLDivElement>(null);
  const mvRef = useRef<ModelViewerEl>(null);
  // 1 on the server and the first client render (no hydration mismatch);
  // the real scale is applied once mounted.
  const [mvK, setMvK] = useState(1);
  useEffect(() => {
    setMvK(Math.min(1, MV_MAX_DPR / (window.devicePixelRatio || 1)));
  }, []);
  const worldBgRef = useRef<HTMLDivElement>(null);
  const arRoomRef = useRef<HTMLDivElement>(null);
  const arTableRef = useRef<HTMLDivElement>(null);
  const worldRoomRef = useRef<HTMLDivElement>(null);
  const worldShoeRef = useRef<HTMLDivElement>(null);
  const phoneRearRef = useRef<HTMLDivElement>(null);
  const phoneSliceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scanFloorRef = useRef<SVGGElement | null>(null);
  const cloudRef = useRef<HTMLCanvasElement>(null);
  const meshRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const screens = useRef<Record<string, HTMLDivElement | null>>({});
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const railRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const thumbRefs = useRef<(HTMLDivElement | null)[]>([]);
  const thumbImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const chipRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const chipsRef = useRef<HTMLDivElement>(null);
  const tickRefs = useRef<(SVGLineElement | null)[]>([]);
  const dialMarkRef = useRef<SVGGElement>(null);
  const t = useRef<Record<string, HTMLElement | null>>({});
  const hintRef = useRef<HTMLDivElement>(null);

  const geo = useRef<Geo | null>(null);
  const state = useRef({
    loaded: false,
    snaps: [] as (string | null)[],
    /** Slots whose snapshot is still encoding. */
    snapPending: new Set<number>(),
    cloud: null as { points: CloudPoint[]; byC: Buckets; byG: Buckets; w: number; h: number; mask: string } | null,
    cloudBusy: false,
    lastOrbit: "",
    lastBox: { w: 0, h: 0 },
    lastTicks: -1,
    lastZ: "",
    wasInProcess: false,
    p: 0,
    /** The rail's lit chapter, held through side swaps. */
    rail: -1,
    /** Phones: where the AR caption ends, in stage px. Measured once per size. */
    arCapB: null as number | null,
    /** Phones: where the hero copy (badge to CTA) ends, in stage px. */
    heroB: null as number | null,
  });
  const renderRef = useRef<((p: number) => void) | null>(null);

  const { scrollYProgress } = useScroll({ target: rootRef, offset: ["start start", "end end"] });

  // ── snapshots ──────────────────────────────────────────────────────────────
  // Synchronous on purpose: toDataURL copies the frame already drawn, and
  // waiting a frame first made a quick scroll skip most of the slots.
  const captureSnap = useCallback((slot: number) => {
    const st = state.current;
    const mv = mvRef.current;
    if (!mv || st.snaps[slot] || st.snapPending.has(slot)) return;
    // toBlob, not toDataURL: both copy the frame synchronously, but
    // toDataURL then PNG-encodes the full canvas on the main thread, inside
    // the scroll handler — ~6ms on a laptop and several times that on a
    // phone, eight times per scan, which is where a fast flick stuttered.
    // toBlob encodes off the scroll path and hands back a small blob URL.
    st.snapPending.add(slot);
    mv.toBlob({ mimeType: "image/png" })
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        st.snaps[slot] = url;
        const img = thumbImgRefs.current[slot];
        if (img) img.src = url;
      })
      .catch(() => {
        /* a failed snapshot just leaves that photo out */
      })
      .finally(() => st.snapPending.delete(slot));
  }, []);

  const buildCloud = useCallback(async () => {
    const st = state.current;
    const mv = mvRef.current;
    const box = modelBoxRef.current;
    const canvas = cloudRef.current;
    if (!mv || !box || !canvas || st.cloudBusy || st.cloud) return;
    st.cloudBusy = true;
    try {
      mv.jumpCameraToGoal();
      await nextFrame();
      await nextFrame();
      const url = mv.toDataURL("image/png");
      const w = Math.round(box.offsetWidth);
      const h = Math.round(box.offsetHeight);
      const img = new Image();
      img.src = url;
      await img.decode();
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const ctx = off.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      const step = Math.max(2, Math.round(Math.sqrt((w * h) / CLOUD_SAMPLES())));
      const points: CloudPoint[] = [];
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const i = (y * w + x) * 4;
          // High threshold: the soft contact shadow is not part of the object.
          if (data[i + 3] < 170) continue;
          // Quantised to 16 levels per channel: invisible at dot size, and it
          // turns thousands of distinct colours into a few hundred buckets.
          const q4 = (v: number) => (v & 0xf0) | 0x08;
          const [r, gg, b] = [q4(data[i]), q4(data[i + 1]), q4(data[i + 2])];
          const ang = Math.random() * Math.PI * 2;
          const rad = (0.35 + Math.random() * 0.55) * Math.max(w, h);
          const grey = Math.round(0.3 * r + 0.59 * gg + 0.11 * b);
          points.push({
            tx: x + (Math.random() - 0.5) * step * 0.6,
            ty: y + (Math.random() - 0.5) * step * 0.6,
            sx: w / 2 + Math.cos(ang) * rad,
            sy: h / 2 + Math.sin(ang) * rad,
            c: `rgb(${r},${gg},${b})`,
            g: `rgb(${grey},${grey},${Math.min(255, grey + 30)})`,
            d: Math.random() * 0.35,
          });
        }
      }
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      st.cloud = { points, byC: bucket(points, "c"), byG: bucket(points, "g"), w, h, mask: url };
      if (meshRef.current) {
        meshRef.current.style.setProperty("mask-image", `url(${url})`);
        meshRef.current.style.setProperty("-webkit-mask-image", `url(${url})`);
      }
    } catch {
      /* no cloud: the stage falls back to photos → mesh → texture */
    } finally {
      st.cloudBusy = false;
      // Draw it now, not on the next scroll event.
      renderRef.current?.(st.p);
    }
  }, []);

  // ── the frame ──────────────────────────────────────────────────────────────
  const render = useCallback(
    (P: number) => {
      const g = geo.current;
      if (!g) return;
      const st = state.current;
      st.p = P;
      // `P` is progress through the whole section. The product's journey —
      // and every beat below written against T — plays in its first
      // STORY_SPAN, as `p` (slowed through each side swap: see storyT);
      // "Who it's for" and "Features" play after it, as `tail`.
      const p = storyT(P / STORY_SPAN);
      const tail = clamp((P - STORY_SPAN) / (1 - STORY_SPAN));

      // Which half the phone scene is on. One transform for the whole layer,
      // so each scene keeps its own layout and only the layer moves. It fades
      // out as the closing chapters' cards come in.
      const scene = sceneRef.current;
      if (scene) {
        const so = 1 - ss(tail, 0, 0.06);
        scene.style.transform = `translate3d(${(g.mirrorDx * visualOnLeft(p, rtl)).toFixed(1)}px, 0, 0)`;
        scene.style.opacity = String(so);
        // Hidden until the first measure (SSR), and once it has faded out:
        // nothing in it is text, so nothing is lost to a screen reader.
        scene.style.visibility = so > 0.001 ? "visible" : "hidden";
      }

      // The closing chapters: their cards come in one after another.
      caseRefs.current.forEach((el, i) => {
        if (!el) return;
        const inn = ease(ss(tail, 0.1 + i * 0.05, 0.2 + i * 0.05));
        el.style.opacity = String(inn * (1 - ss(tail, 0.42, 0.48)));
        el.style.transform = `translate3d(0, ${((1 - inn) * 24).toFixed(1)}px, 0)`;
      });
      featureRefs.current.forEach((el, i) => {
        if (!el) return;
        const inn = ease(ss(tail, 0.55 + i * 0.035, 0.65 + i * 0.035));
        el.style.opacity = String(inn);
        el.style.transform = `translate3d(0, ${((1 - inn) * 24).toFixed(1)}px, 0)`;
      });

      const intro = ease(ss(p, 0, 0.07));
      // Phones: under the hero the scan room stood behind the copy, its wall
      // and the shoe running into the CTA. Hold it just below the hero copy,
      // and let it rise into place as the scan begins. The phone's orbit
      // rides with it, so it stays on the ring. Desktop has a half each.
      let roomDy = 0;
      if (!g.desktop) {
        if (st.heroB == null) {
          const cap = captionRefs.current[0];
          const stage = stageRef.current;
          if (cap && stage) st.heroB = bottomIn(stage, cap);
        }
        if (st.heroB != null) {
          const k = Math.max(g.world.w / WORLD_VB.w, g.world.h / WORLD_VB.h);
          const horizon = g.world.y + (g.world.h - WORLD_VB.h * k) / 2 + WORLD_VB.horizon * k;
          roomDy = Math.max(0, st.heroB + 28 - horizon) * (1 - ease(ss(p, 0.01, 0.08)));
        }
      }
      const sScan = ss(p, 0.1, 0.34);
      const q = ss(p, T.process[0], T.process[1]);
      const inProcess = p >= T.process[0] - 0.005 && p < T.process[1];
      const r = ss(p, T.review[0], T.review[1]);
      const sh = ss(p, T.share[0], T.share[1]);
      const a = ss(p, T.ar[0], T.ar[1]);

      // Phone. While scanning it walks a full circle around the product
      // (which stays still in its room); afterwards it comes to the front.
      const toSide = ease(ss(p, 0.355, 0.39)) * (1 - ease(ss(p, 0.6, 0.635)));
      const orbitBlend = 1 - ease(ss(p, 0.35, 0.39));
      const theta = sScan * Math.PI * 2;
      const depth = Math.cos(theta); // 1 = in front of the product, -1 = behind it
      let px = g.rest.x;
      let py = g.rest.y;
      let ps = 1;
      let pop = 1;
      if (g.desktop) {
        px = mix(px, g.side.x, toSide);
        py = mix(py, g.side.y, toSide);
        ps = mix(1, g.sideScale, toSide);
      } else {
        pop *= 1 - toSide;
        ps = mix(1, g.sideScale, toSide);
      }
      const o = g.orbit;
      const os = o.scale * (1 + 0.16 * depth);
      const ox = o.cx + o.rx * Math.sin(theta) - g.pw / 2;
      // Held at chest height: the phone's centre rides above the product.
      const oy = o.cy + o.ry * depth - g.ph * os * 0.12 - g.ph / 2 + (1 - intro) * g.vh * 0.25 + roomDy;
      px = mix(px, ox, orbitBlend);
      py = mix(py, oy, orbitBlend);
      ps = mix(ps, os, orbitBlend);
      pop *= mix(1, intro, orbitBlend);
      // Held off to one side of the table, and turned, for the AR section.
      const arHold = ss(p, 0.78, 0.845) * (1 - ss(p, 0.935, 0.965));
      const arYaw = AR_PHONE_YAW * arHold;
      px = mix(px, g.arPhoneX, arHold);
      if (!g.desktop && arHold > 0) {
        // Phones: the AR caption is the longest of the journey, and the
        // phone at full size ran up into its last lines. Fit the held phone
        // to the band between that caption and the bottom of the screen.
        if (st.arCapB == null) {
          const cap = captionRefs.current[CHAPTERS.indexOf("ar")];
          const stage = stageRef.current;
          if (cap && stage) st.arCapB = bottomIn(stage, cap);
        }
        if (st.arCapB != null) {
          const top = st.arCapB + 14;
          const bottom = g.vh - 18;
          // 0.9: the tilt makes the phone's bounding box taller than ph.
          const fit = clamp(((bottom - top) * 0.9) / g.ph, 0.6, 1);
          ps = mix(ps, Math.min(ps, fit), arHold);
          py = mix(py, (top + bottom) / 2 - g.ph / 2, arHold);
        }
      }
      // Turn to keep the camera on the product: screen towards us in front,
      // edge-on at the sides, its back to us when it's behind the product.
      // Never quite edge-on at the sides (it would vanish): ease the turn.
      const rot = ((theta * 180) / Math.PI - 26 * Math.sin(theta)) * orbitBlend + arYaw;
      // Two different questions that were wrongly answered by one flag.
      //
      // "Is the phone's back towards us?" is about its FACING, so it follows
      // the turn: the back shows once |rot| passes 90. "Is the phone behind
      // the product?" is about its POSITION on the orbit, so it follows
      // cos(theta). They part company because the turn is eased and lags the
      // walk (rot = theta - 26*sin(theta)): at theta 90-114 the phone is past
      // the product but still turned 64-90 and plainly facing us, and the old
      // `depth < 0` flipped it to its back there anyway. Same again at
      // theta 246-270. That is the ~24 degrees of wrong-side phone at each
      // quarter. Splitting them also moves the swap to the moment the phone is
      // edge-on, where it is a sliver and the change cannot be seen.
      const facingAway = orbitBlend > 0.5 && Math.cos((rot * Math.PI) / 180) < 0;
      const behind = orbitBlend > 0.5 && depth < 0;
      // The body's orientation, as one spin. Everything that belongs to the
      // phone uses this: the shell, its four faces and the camera view.
      const spin = `rotateZ(${(AR_PHONE_ROLL * arHold).toFixed(2)}deg) ` +
        `rotateX(${(AR_PHONE_PITCH * arHold).toFixed(2)}deg) rotateY(${rot.toFixed(2)}deg)`;
      const phoneT = `translate3d(${px}px, ${py}px, 0) perspective(1400px) ${spin} scale(${ps})`;
      for (const el of [phoneBackRef.current, phoneFrontRef.current]) {
        if (!el) continue;
        el.style.transform = phoneT;
        el.style.opacity = String(pop);
      }
      // The body's thickness: copies of the shell's outline stacked back
      // through the depth. The spin orients the body, translateZ walks each
      // slice away from the camera *in the body frame*, and they paint under
      // the shell, so only the part that sticks out past it is seen — which is
      // exactly the rail. Depth is scaled with the phone or the thickness
      // would not shrink as it does.
      const pcx = px + g.pw / 2;
      const pcy = py + g.ph / 2;
      const bodyDepth = g.pw * PHONE_DEPTH * ps;
      for (let i = 0; i < PHONE_SLICES; i++) {
        const el = phoneSliceRefs.current[i];
        if (!el) continue;
        const z = -bodyDepth * ((i + 1) / PHONE_SLICES);
        el.style.transform =
          `translate3d(${px}px, ${py}px, 0) perspective(1400px) ${spin} ` +
          `translateZ(${z.toFixed(2)}px) scale(${ps})`;
        el.style.opacity = String(pop);
      }
      if (phoneRearRef.current) phoneRearRef.current.style.opacity = facingAway ? "1" : "0";
      // Behind the product, the phone goes behind it in the stacking order.
      const z = behind ? "behind" : "front";
      if (z !== st.lastZ) {
        st.lastZ = z;
        const [zb, zm, zf] = behind ? [2, 3, 4] : [10, 11, 12];
        // The edges are part of the shell, so they stack with it: under the
        // product while the phone is behind it, over it while in front.
        // The body sits under the shell, so the screen and bezel always cover
        // the slices and only the rail shows.
        for (const el of phoneSliceRefs.current) {
          if (el) el.style.zIndex = String(zb - 1);
        }
        if (phoneBackRef.current) phoneBackRef.current.style.zIndex = String(zb);
        if (modelBoxRef.current) modelBoxRef.current.style.zIndex = String(zm);
        if (phoneFrontRef.current) phoneFrontRef.current.style.zIndex = String(zf);
      }

      // The room, with the product standing in it, while it's being scanned.
      const worldO = 1 - ss(p, 0.345, 0.375);
      for (const [el, r0] of [
        [worldBgRef.current, g.world],
        [worldShoeRef.current, g.worldShoe],
      ] as const) {
        if (!el) continue;
        el.style.opacity = String(worldO);
        el.style.transform = `translate3d(${r0.x}px, ${(r0.y + roomDy).toFixed(1)}px, 0)`;
        el.style.width = `${r0.w}px`;
        el.style.height = `${r0.h}px`;
        el.style.visibility = worldO > 0.001 ? "visible" : "hidden";
      }
      if (t.current.path) {
        // The ring IS the phone's orbit, dropped to the floor: same semi-axes
        // (o.rx, o.ry), only a lower centre. A horizontal circle in 3D always
        // projects to the same ellipse whatever its height, so reusing the
        // orbit's own numbers is not an approximation — it is the same path.
        // It used to be (rx * 0.95, rx * 0.2): a shape derived from rx alone,
        // unrelated to the ry the phone actually travels.
        const ringY = g.worldShoe.y + g.worldShoe.h * 0.7;
        const rrx = o.rx;
        const rry = o.ry;
        t.current.path.style.left = `${o.cx - rrx - g.world.x}px`;
        t.current.path.style.top = `${ringY - rry - g.world.y}px`;
        t.current.path.style.width = `${rrx * 2}px`;
        t.current.path.style.height = `${rry * 2}px`;
        t.current.path.style.opacity = String(0.25 + 0.55 * ss(p, 0.08, 0.12));
      }
      // The camera view's floor slides past as the phone walks around.
      scanFloorRef.current?.setAttribute("transform", `translate(${f2(-((sScan * 360) % 30) * 0.5)} 0)`);

      // The customer's room fades in just before the AR screen does, so the
      // phone is already standing in a room by the time its screen lights up,
      // and clears before the outro copy lands.
      {
        // The customer's room and the bare table in it share one window: they
        // are one scene and must never be on screen without each other.
        const arO = ss(p, 0.785, 0.83) * (1 - ss(p, 0.935, 0.962));
        for (const [el, r0] of [
          [arRoomRef.current, g.arRoom],
          [arTableRef.current, g.arTable],
        ] as const) {
          if (!el) continue;
          el.style.opacity = String(arO);
          el.style.visibility = arO > 0.001 ? "visible" : "hidden";
          el.style.transform = `translate3d(${r0.x}px, ${r0.y}px, 0)`;
          el.style.width = `${r0.w}px`;
          el.style.height = `${r0.h}px`;
        }
      }

      // Phone screens.
      const sc = screens.current;
      const setO = (el: HTMLElement | null | undefined, o: number) => {
        if (el) el.style.opacity = String(clamp(o));
      };
      setO(sc.scan, 1 - ss(p, 0.37, 0.39));
      setO(sc.scanHud, 1 - ss(p, 0.35, 0.365));
      setO(sc.process, windowed(p, 0.375, 0.62, 0.012));
      setO(sc.review, windowed(p, 0.625, 0.71, 0.01));
      setO(sc.share, windowed(p, 0.715, 0.8, 0.01));
      setO(sc.ar, ss(p, 0.8, 0.815));
      setO(sc.arHud, ss(p, 0.8, 0.815));

      // Scan HUD.
      const photos = Math.round(TOTAL_PHOTOS * sScan);
      if (t.current.count) t.current.count.textContent = `${photos}/${TOTAL_PHOTOS}`;
      setO(t.current.moveHint, 1 - ss(sScan, 0.12, 0.2));
      setO(t.current.keepHint, ss(sScan, 0.16, 0.24) * (1 - ss(sScan, 0.9, 0.96)));
      setO(t.current.doneHint, ss(sScan, 0.95, 1));
      setO(t.current.next, ss(sScan, 0.95, 1));
      const filled = Math.round(DIAL_TICKS * sScan);
      if (filled !== st.lastTicks) {
        st.lastTicks = filled;
        tickRefs.current.forEach((el, i) => {
          if (!el) return;
          el.setAttribute("stroke", i < filled ? K.brand : "rgba(255,255,255,0.45)");
          el.setAttribute("stroke-width", i < filled ? "3.4" : "2");
        });
      }
      dialMarkRef.current?.setAttribute("transform", `rotate(${sScan * 360} 100 100)`);

      // Processing screen in the phone.
      const pct = Math.round(q * 100);
      const phase = [...PROCESS_PHASES].reverse().find((ph) => q >= ph.at) ?? PROCESS_PHASES[0];
      if (t.current.pct) t.current.pct.textContent = fmt.number(pct / 100, { style: "percent" });
      if (t.current.step) t.current.step.textContent = tr(`phone.status.${phase.key}`);
      if (t.current.bar) t.current.bar.style.width = `${pct}%`;
      if (t.current.eta) {
        const secs = Math.round((1 - q) * 9 * 60);
        t.current.eta.textContent = tr("phone.eta", {
          time: `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`,
        });
      }

      // Review screen: Upload gets pressed, then uploads.
      const press = ss(r, 0.45, 0.6);
      if (t.current.upload) {
        t.current.upload.style.transform = `scale(${1 - 0.05 * press * (1 - ss(r, 0.6, 0.7))})`;
        t.current.upload.style.boxShadow = press > 0 ? `0 0 0 ${2 * press}px ${K.green}` : "none";
      }
      setO(t.current.uploading, ss(r, 0.62, 0.72));
      if (t.current.uploadBar) t.current.uploadBar.style.width = `${Math.round(ss(r, 0.65, 1) * 100)}%`;

      // Share screen.
      const qrIn = ease(ss(sh, 0.05, 0.35));
      if (t.current.qr) {
        t.current.qr.style.transform = `scale(${mix(0.6, 1, qrIn)})`;
        t.current.qr.style.opacity = String(qrIn);
      }
      setO(t.current.copied, ss(sh, 0.55, 0.65));

      // Model.
      const mv = mvRef.current;
      const box = modelBoxRef.current;
      const inPhone = screenRect(g, px, py, ps);
      let rect: Rect = inPhone;
      // The camera view lives on the screen, so it goes when the screen does.
      let mop = facingAway ? 0 : pop;
      let filter = "none";
      // The phone's camera sees the product from wherever the phone is.
      let orbit = `${f2(WORLD_THETA + 360 * sScan)}deg ${f2(72 + 4 * Math.sin(theta))}deg auto`;
      let extraScale = 1;
      let boxRot = rot;

      if (p >= T.process[0] - 0.005 && p < T.process[1]) {
        rect = lerpRect(inPhone, g.proc, ease(ss(p, 0.355, 0.39)));
        boxRot = 0;
        orbit = PROCESS_ORBIT;
        mop = q < 0.3 ? 1 - ss(q, 0.04, 0.14) : ss(q, 0.52, 0.6);
        // Mesh then texture: grey "clay" from the mesh step, colour swept
        // back in for texturing. Not during the opening fade-out.
        const grey = q < 0.3 ? 0 : 1 - ss(q, 0.72, 0.9);
        filter = `grayscale(${grey}) brightness(${mix(1, 1.18, grey)}) contrast(${mix(1, 0.82, grey)})`;
      } else if (p >= T.process[1] && p < T.ar[0]) {
        const back = ease(ss(p, 0.6, 0.635));
        rect = lerpRect(g.proc, inPhone, back);
        boxRot = 0;
        orbit = PROCESS_ORBIT;
        mop = 1 - ss(p, 0.62, 0.635);
      } else if (p >= T.ar[0]) {
        // Raised so the product stands on the TABLE top (TABLE_SCREEN_Y)
        // rather than on the floor as it used to. The box bottom is NOT the
        // product's base: model-viewer fits the model inside its box with
        // padding, so the visible base sits MODEL_BASE_INSET of the box height
        // above the bottom edge. Measured, not guessed — ignoring it left the
        // shoe hovering ~60px over the table at 1440.
        // Smaller than it was: standing on a table rather than on the floor,
        // the product has to look like an object on furniture, not like it is
        // wearing the table.
        const boxH = inPhone.h * 0.36;
        const floor: Rect = {
          x: inPhone.x,
          y: inPhone.y + inPhone.h * TABLE_SCREEN_Y - boxH * (1 - MODEL_BASE_INSET),
          w: inPhone.w,
          h: boxH,
        };
        const drop = ease(ss(a, 0.28, 0.4));
        rect = { ...floor, y: floor.y - (1 - drop) * floor.h * 0.18 };
        mop = ss(a, 0.28, 0.33);
        extraScale = mix(0.86, 1, drop) * (1 + 0.16 * ss(a, 0.72, 0.86));
        orbit = `${200 + 150 * ss(a, 0.3, 1)}deg 72deg auto`;
        // The camera view turns with the phone it is on.
        boxRot = arYaw;
      }

      // The product is on the phone's screen and NOWHERE else — that is the
      // whole claim the AR section makes, and the bare table beside the phone
      // is there to prove it. The model box is a stage element, not a child of
      // the screen, so nothing clips it: the "scale it to size" beat grew it
      // 16% past the bezel and it read as sitting in the room after all.
      // clip-path is resolved in the element's OWN box, before the transform,
      // so the scale has to be divided back out to find the right inset.
      let clipPath = "none";
      if (p >= T.ar[0] && rect.w > 0 && rect.h > 0) {
        const local = (v: number, origin: number, size: number) =>
          size / 2 + (v - origin - size / 2) / extraScale;
        const cl = clamp(local(inPhone.x, rect.x, rect.w), 0, rect.w);
        const cr = rect.w - clamp(local(inPhone.x + inPhone.w, rect.x, rect.w), 0, rect.w);
        const ct = clamp(local(inPhone.y, rect.y, rect.h), 0, rect.h);
        const cb = rect.h - clamp(local(inPhone.y + inPhone.h, rect.y, rect.h), 0, rect.h);
        clipPath = `inset(${ct.toFixed(1)}px ${cr.toFixed(1)}px ${cb.toFixed(1)}px ${cl.toFixed(1)}px)`;
      }

      if (box) {
        // Same perspective and turn as the phone, about the same centre, so
        // the camera view stays glued to the phone's screen as it turns.
        // The camera view is part of the phone, so it takes the SAME spin
        // about the SAME point — the shell's centre, not its own. Placing the
        // element's centre on the shell's centre first puts its perspective
        // origin there too, so the two projections agree; the spin then turns
        // the body, and the trailing translate walks out to where the view
        // actually sits within it. Spinning it about its own centre instead
        // was fine while the box was concentric with the shell, but in AR it
        // sits low in the screen and any pitch would slide it off.
        const boxSpin =
          `rotateZ(${(AR_PHONE_ROLL * arHold).toFixed(2)}deg) ` +
          `rotateX(${(AR_PHONE_PITCH * arHold).toFixed(2)}deg) rotateY(${boxRot.toFixed(2)}deg)`;
        box.style.transform =
          `translate3d(${(pcx - rect.w / 2).toFixed(2)}px, ${(pcy - rect.h / 2).toFixed(2)}px, 0) ` +
          `perspective(1400px) ${boxSpin} ` +
          `translate3d(${(rect.x + rect.w / 2 - pcx).toFixed(2)}px, ${(rect.y + rect.h / 2 - pcy).toFixed(2)}px, 0) ` +
          `scale(${extraScale})`;
        box.style.clipPath = clipPath;
        const w = Math.round(rect.w);
        const h = Math.round(rect.h);
        if (w !== st.lastBox.w || h !== st.lastBox.h) {
          st.lastBox = { w, h };
          box.style.width = `${w}px`;
          box.style.height = `${h}px`;
        }
      }
      if (mv) {
        // Opacity on the viewer, not its box: the point cloud, wireframe and
        // sweep live in the same box and must show while the model is hidden.
        mv.style.opacity = String(clamp(mop));
        mv.style.filter = filter;
        if (orbit !== st.lastOrbit) {
          st.lastOrbit = orbit;
          mv.cameraOrbit = orbit;
          // Snap, don't ease. Everything else on the stage is set straight
          // from the scroll position; an easing camera lagged behind the
          // phone it is meant to be inside, and kept re-rendering the model
          // for several frames after each scroll step to catch up.
          // (Before model-viewer's script has loaded the element is not yet
          // upgraded and has no such method; its load re-renders anyway.)
          if (typeof mv.jumpCameraToGoal === "function") mv.jumpCameraToGoal();
        }
        if (inProcess && !st.wasInProcess) {
          if (typeof mv.jumpCameraToGoal === "function") mv.jumpCameraToGoal();
          // A fast scroll can skip angles; fill any empty photo from its
          // nearest captured neighbour so the stage always has its photos.
          const have = st.snaps.map((u, i) => (u ? i : -1)).filter((i) => i >= 0);
          if (have.length) {
            for (let i = 0; i < SNAP_SLOTS; i++) {
              if (st.snaps[i]) continue;
              const near = have.reduce((b, j) => (Math.abs(j - i) < Math.abs(b - i) ? j : b), have[0]);
              const img = thumbImgRefs.current[i];
              if (img) img.src = st.snaps[near] as string;
            }
          }
        }
      }
      st.wasInProcess = inProcess;

      // Snapshots while scanning become the "photos".
      if (st.loaded && p > T.scan[0] && p < T.scan[1] + 0.01) {
        const slot = Math.min(SNAP_SLOTS - 1, Math.floor(sScan * SNAP_SLOTS));
        if (!st.snaps[slot]) captureSnap(slot);
      }
      // Once the model sits still in the processing box, sample the cloud.
      if (st.loaded && inProcess && q > 0.06 && q < 0.5 && !st.cloud) void buildCloud();

      // Photos fly from the phone into the processing box.
      const fly = ease(ss(q, 0.05, 0.3));
      const thumbW = g.proc.w * 0.3;
      const centre = { x: g.proc.x + g.proc.w / 2, y: g.proc.y + g.proc.h / 2 };
      const from = g.desktop
        ? { x: g.side.x + g.pw / 2, y: g.side.y + g.ph / 2 }
        : centre;
      thumbRefs.current.forEach((el, i) => {
        if (!el) return;
        const have = Boolean(thumbImgRefs.current[i]?.getAttribute("src"));
        const ang = (i / SNAP_SLOTS) * Math.PI * 2;
        const spread = g.desktop ? g.proc.w * 0.55 : g.proc.w * 0.62;
        const sx = from.x + Math.cos(ang) * spread * (g.desktop ? 0.6 : 1);
        const sy = from.y + Math.sin(ang) * spread * 0.75;
        const lag = clamp(fly * 1.25 - i * 0.03);
        const x = mix(sx, centre.x, lag) - thumbW / 2;
        const y = mix(sy, centre.y, lag) - (thumbW * 1.25) / 2;
        const rot = mix((i % 2 ? 1 : -1) * (6 + i * 2), 0, lag);
        el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${mix(1, 0.3, lag)})`;
        el.style.opacity = have && inProcess ? String(ss(q, 0.03, 0.08) * (1 - ss(q, 0.24, 0.32))) : "0";
      });

      // Point cloud.
      const canvas = cloudRef.current;
      const cloud = st.cloud;
      if (canvas) {
        const show = inProcess ? ss(q, 0.16, 0.22) * (1 - ss(q, 0.54, 0.62)) : 0;
        canvas.style.opacity = String(show);
        if (show > 0 && cloud) {
          const ctx = canvas.getContext("2d");
          if (ctx) {
            const dpr = canvas.width / cloud.w;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, cloud.w, cloud.h);
            // Converge by ~0.4, then hold the formed shape (in colour) so
            // it reads as the object before the mesh takes over.
            const k = ss(q, 0.17, 0.4);
            const colour = ss(q, 0.36, 0.44);
            const size = Math.max(1.6, cloud.w / 200);
            for (const [style, pts] of colour > 0.5 ? cloud.byC : cloud.byG) {
              ctx.fillStyle = style;
              for (const pt of pts) {
                const tt = ease(clamp((k - pt.d * 0.4) / (1 - pt.d * 0.4)));
                ctx.fillRect(mix(pt.sx, pt.tx, tt), mix(pt.sy, pt.ty, tt), size, size);
              }
            }
          }
        }
      }
      if (meshRef.current) {
        meshRef.current.style.opacity = String(
          inProcess && cloud ? ss(q, 0.5, 0.58) * (1 - ss(q, 0.74, 0.84)) * 0.9 : 0,
        );
      }
      if (sweepRef.current) {
        const sw = ss(q, 0.72, 0.92);
        sweepRef.current.style.top = `${mix(-8, 100, sw)}%`;
        sweepRef.current.style.opacity = String(inProcess ? windowed(q, 0.72, 0.92, 0.03) : 0);
      }
      if (chipsRef.current) {
        chipsRef.current.style.opacity = String(windowed(p, 0.38, 0.61, 0.015));
        chipsRef.current.style.transform = `translate3d(${g.proc.x}px, ${g.proc.y + g.proc.h + 18}px, 0)`;
        chipsRef.current.style.width = `${g.proc.w}px`;
      }
      chipRefs.current.forEach((el, i) => {
        if (!el) return;
        const on = q >= PROCESS_PHASES[i].at && (i === PROCESS_PHASES.length - 1 || q < PROCESS_PHASES[i + 1].at);
        el.dataset.on = on ? "1" : q >= PROCESS_PHASES[i].at ? "done" : "0";
      });

      // AR HUD.
      if (t.current.banner) {
        const bin = ease(ss(a, 0.02, 0.1)) * (1 - ease(ss(a, 0.2, 0.26)));
        t.current.banner.style.transform = `translateY(${mix(-140, 0, bin)}%)`;
        t.current.banner.style.opacity = String(bin);
      }
      setO(t.current.reticle, windowed(a, 0.12, 0.3, 0.03));
      setO(t.current.arChips, ss(a, 0.36, 0.42));
      const arStep = a < 0.5 ? 0 : a < 0.7 ? 1 : 2;
      ["place", "move", "scale"].forEach((k, i) => {
        const el = t.current[`chip-${k}`];
        if (el) el.dataset.on = i === arStep ? "1" : "0";
      });
      setO(t.current.pinch, windowed(a, 0.7, 0.88, 0.03));

      // Captions and rail.
      CHAPTERS.forEach((key, i) => {
        const el = captionRefs.current[i];
        if (!el) return;
        const o = chapterOpacity(key, p, tail);
        el.style.opacity = String(o);
        el.style.transform = `translate3d(0, ${((1 - o) * 14).toFixed(1)}px, 0)`;
        el.style.pointerEvents = o > 0.5 ? "auto" : "none";
      });
      // The rail lights the chapter whose text is most on screen; before
      // the first one (the hero), none. While the phone crosses sides no
      // text is up, and the rail holds the chapter being left.
      let cur = -1;
      let best = 0.001;
      STEPS.forEach((k, i) => {
        const o = chapterOpacity(k, p, tail);
        if (o >= best) [cur, best] = [i, o];
      });
      if (cur === -1 && p > T.scan[0]) cur = st.rail;
      st.rail = cur;
      railRefs.current.forEach((el, i) => {
        if (el) el.dataset.on = i === cur ? "1" : i < cur ? "done" : "0";
      });
      if (hintRef.current) hintRef.current.style.opacity = String(1 - ss(p, 0.01, 0.04));
    },
    [buildCloud, captureSnap, fmt, rtl, tr],
  );

  useEffect(() => {
    renderRef.current = render;
  }, [render]);
  useMotionValueEvent(scrollYProgress, "change", render);

  // Geometry, and re-render on resize.
  useEffect(() => {
    let last = "";
    const measure = () => {
      const stage = stageRef.current;
      // The stage's own box, not the window: innerWidth includes a classic
      // scrollbar, which put every scene ~15px right of where it was solved.
      const vw = stage?.clientWidth || window.innerWidth;
      const vh = stage?.clientHeight || window.innerHeight;
      // Phones fire resize whenever the address bar shows or hides. The svh
      // stage does not change size then, so there is nothing to re-solve —
      // and re-solving meant throwing the point cloud away and rebuilding it
      // (a full canvas capture plus a pixel read) in the middle of a scroll.
      const size = `${vw}x${vh}`;
      if (size === last) return;
      last = size;
      const prevProc = geo.current?.proc;
      const g = computeGeo(vw, vh, vw >= 640 ? NAV_INSET.sm : NAV_INSET.xs);
      geo.current = g;
      if (stage) {
        stage.style.setProperty("--u", `${g.pw / 100}px`);
        stage.style.setProperty("--thumb-w", `${g.proc.w * 0.3}px`);
      }
      for (const el of [phoneBackRef.current, phoneFrontRef.current]) {
        if (!el) continue;
        el.style.width = `${g.pw}px`;
        el.style.height = `${g.ph}px`;
      }
      for (const el of phoneSliceRefs.current) {
        if (!el) continue;
        el.style.width = `${g.pw}px`;
        el.style.height = `${g.ph}px`;
        el.style.borderRadius = `${g.pw * SHELL_RADIUS}px`;
      }
      // A different box size means a different silhouette: resample.
      if (!prevProc || prevProc.w !== g.proc.w || prevProc.h !== g.proc.h) state.current.cloud = null;
      state.current.arCapB = null;
      state.current.heroB = null;
      render(scrollYProgress.get());
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [render, scrollYProgress]);

  // model-viewer is a custom element: load it on the client only.
  useEffect(() => {
    let cancelled = false;
    import("@google/model-viewer").then(() => {
      const mv = mvRef.current;
      if (!mv || cancelled) return;
      const onLoad = () => {
        state.current.loaded = true;
        render(scrollYProgress.get());
      };
      if (mv.loaded) onLoad();
      mv.addEventListener("load", onLoad);
    });
    return () => {
      cancelled = true;
    };
  }, [render, scrollYProgress]);

  const setT = (k: string) => (el: HTMLElement | null) => {
    t.current[k] = el;
  };
  const setScreen = (k: string) => (el: HTMLDivElement | null) => {
    screens.current[k] = el;
  };
  const u = (n: number) => `calc(var(--u) * ${n})`;

  /** The rail's chapters are buttons: the story is long, and you can skip it. */
  const jumpTo = (key: keyof typeof JUMP_TO) => {
    const root = rootRef.current;
    if (!root) return;
    const top = root.getBoundingClientRect().top + window.scrollY;
    const span = root.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + JUMP_TO[key] * span, behavior: "smooth" });
  };


  return (
    <section
      ref={rootRef}
      id="how-it-works"
      aria-labelledby="story-title"
      className="relative bg-surface-card"
      style={{ height: `${SECTION_VH}vh` }}
    >
      {/* Eight screens of scroll is a lot to tab or scroll past: let people out. */}
      <a
        href="#story-end"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-24 focus:z-40 focus:rounded-full focus:bg-surface-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-content focus:shadow-popover"
      >
        {tr("skip")}
      </a>
      {/* Not hidden before hydration: the first frame is the page's hero, and
          its text must paint with the HTML. Only the picture layer waits for
          its geometry (render sets the scene's visibility). */}
      {/* svh, not dvh: on phones the address bar shows and hides as you
          scroll, and a dvh stage resized with it — a resize on every toggle,
          each one re-solving the whole scene mid-scroll. svh never changes. */}
      <div ref={stageRef} className="sticky top-0 h-svh w-full overflow-hidden">
        {/* Soft brand glows, as in the launch video. */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -start-32 top-1/4 size-[36rem]" style={{ background: GLOW(15) }} />
          <div className="absolute -end-24 bottom-0 size-[30rem]" style={{ background: GLOW(10) }} />
        </div>

        {/* Progress rail, just below the site's floating navbar. Its chapters
            are buttons: the story is long, and this is how you skip around it. */}
        <ol
          aria-label={tr("railLabel")}
          className="absolute left-1/2 top-21 z-30 flex -translate-x-1/2 items-center gap-1.5"
        >
          {STEPS.map((key, i) => (
            <li key={key}>
              <button
                type="button"
                ref={(el) => {
                  railRefs.current[i] = el;
                }}
                data-on="0"
                onClick={() => jumpTo(key)}
                aria-label={tr("jumpTo", { step: tr(`steps.${key}`) })}
                // On phones the dot is 14px tall; the invisible ::before
                // grows the tap target to ~32×38 without changing the look.
                className="relative flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs max-sm:before:absolute max-sm:before:-inset-x-[3px] max-sm:before:-inset-y-3 max-sm:before:content-[''] font-medium text-content-subtle transition-colors hover:text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand data-[on=1]:bg-brand data-[on=1]:text-content-on-brand data-[on=done]:text-brand-text"
              >
                <span className="hidden sm:inline">{tr(`steps.${key}`)}</span>
                <span className="size-1.5 rounded-full bg-current sm:hidden" />
              </button>
            </li>
          ))}
        </ol>

        {/* Captions. On desktop each sits on its own chapter's side
            (TEXT_AT_START) and the visual takes the other half. start/end are
            logical, so in Arabic the zig-zag begins on the right — the side a
            reader starts from. Phones stack text over the visual instead.
            The last two chapters bring their own visual — cards — which sit
            here beside their text rather than in the phone's scene layer, so
            a screen reader meets each heading next to its content. */}
        <div className="pointer-events-none absolute inset-x-5 bottom-5 top-30 z-20 lg:inset-x-0 lg:bottom-0 lg:top-20">
          {CHAPTERS.map((key, i) => {
            const atStart = TEXT_AT_START[key];
            const closing = key === "useCases" || key === "features";
            const caption = (
              <div
                className={cn(
                  // Closing chapters flow in a column with their cards on
                  // phones (see below); the rest overlay the scene.
                  closing ? "relative" : "absolute inset-x-0 top-0",
                  "text-center lg:absolute lg:inset-x-auto lg:top-1/2 lg:-translate-y-1/2 lg:text-start",
                  key === "intro" ? "lg:w-[min(500px,34vw)]" : "lg:w-[min(440px,32vw)]",
                  atStart ? "lg:start-[6vw]" : "lg:end-[6vw]",
                )}
              >
                <div
                  ref={(el) => {
                    captionRefs.current[i] = el;
                  }}
                  // The hero is the first paint, so it is visible in the HTML;
                  // every other chapter starts hidden and render() takes over.
                  className={OWN_LAYER}
                  style={{ opacity: key === "intro" ? 1 : 0 }}
                >
                  {key === "intro" ? (
                    <>
                      <p className="inline-flex items-center gap-2 rounded-full border border-surface-line bg-surface-card px-3 py-1 text-xs text-content-muted sm:text-sm">
                        <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
                        {th("badge")}
                      </p>
                      <h1
                        id="story-title"
                        className="mt-4 text-3xl font-bold leading-tight tracking-tight text-content sm:mt-5 sm:text-4xl xl:text-5xl"
                      >
                        {th("title")}
                      </h1>
                      <p className="mt-3 text-sm leading-relaxed text-content-muted sm:mt-4 sm:text-lg">{th("body")}</p>
                    </>
                  ) : (
                    <>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-brand-text sm:mb-3">
                        {key === "useCases" ? tu("eyebrow") : key === "features" ? tf("eyebrow") : tr(`chapters.${key}.eyebrow`)}
                      </p>
                      <h2 className="text-2xl font-bold leading-tight tracking-tight text-content sm:text-4xl">
                        {key === "useCases" ? tu("title") : key === "features" ? tf("title") : tr(`chapters.${key}.title`)}
                      </h2>
                      {key !== "useCases" && key !== "features" && (
                        <p className="mt-3 text-sm leading-relaxed text-content-muted sm:mt-4 sm:text-base">
                          {tr(`chapters.${key}.body`)}
                        </p>
                      )}
                    </>
                  )}
                  {/* The page's two actions: in the hero, and again once the
                      whole story has been told. */}
                  {(key === "intro" || key === "features") && (
                    <div className="mt-5 flex flex-wrap justify-center gap-3 sm:mt-6 lg:justify-start">
                      <ButtonLink href="/app/sign-up">{th("startTrial")}</ButtonLink>
                      {/* You can't scan your own phone: on a touch screen the
                          Try section has the model and its AR button instead. */}
                      <ButtonLink href="#try" variant="secondary" className="pointer-coarse:hidden">
                        <Icon icon="solar:smartphone-linear" width={18} />
                        {th("tryOnPhone")}
                      </ButtonLink>
                    </div>
                  )}
                  {key === "intro" && (
                    <ul className="mt-6 hidden flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-content-muted sm:flex lg:justify-start">
                      {HERO_PROOF.map((k) => (
                        <li key={k} className="flex items-center gap-1.5">
                          <Icon icon="solar:check-circle-linear" width={16} className="text-success" />
                          {th(`proof.${k}`)}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
            if (!closing) return <Fragment key={key}>{caption}</Fragment>;
            // The cards take the half the text doesn't. Phones: in one column
            // with the text, cards UNDER it. They used to be pinned to the
            // stage's bottom with the text pinned to its top, and on a phone's
            // real visible height (~550-670px with the browser bars) the six
            // feature cards grew up over the heading and its buttons.
            // `lg:contents` drops the column on desktop, where each child is
            // positioned on its own half exactly as before.
            const panel = cn(
              "relative w-full lg:absolute lg:inset-y-0 lg:flex lg:items-center",
              atStart ? "lg:end-[5vw]" : "lg:start-[5vw]",
              "lg:w-[min(600px,44vw)]",
            );
            return (
              <div key={key} className="absolute inset-0 flex flex-col gap-4 sm:gap-6 lg:contents">
                {caption}
                {key === "useCases" ? (
                  <div className={panel}>
                    <ul className="grid w-full gap-3 sm:gap-4">
                      {CASES.map((c, j) => (
                        <li
                          key={c.key}
                          ref={(el) => {
                            caseRefs.current[j] = el;
                          }}
                          className={cn(
                            "flex items-center gap-4 overflow-hidden rounded-card border border-surface-line bg-surface-card p-3 text-start",
                            OWN_LAYER,
                          )}
                          style={{ opacity: 0 }}
                        >
                          <div className="relative aspect-[2/1] w-28 shrink-0 overflow-hidden rounded-brand border border-surface-line sm:w-44">
                            <c.Visual title={tu(`items.${c.key}.alt`)} className="absolute inset-0 h-full w-full" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold text-content sm:text-base">{tu(`items.${c.key}.title`)}</h3>
                            <p className="mt-1 text-xs leading-relaxed text-content-muted max-lg:[@media(max-height:620px)]:hidden sm:text-sm">{tu(`items.${c.key}.text`)}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className={panel}>
                    <dl className="grid w-full grid-cols-2 gap-2.5 sm:gap-4">
                      {FEATURES.map((f, j) => (
                        <div
                          key={f.key}
                          ref={(el) => {
                            featureRefs.current[j] = el;
                          }}
                          // Phones: icon beside the title, to save a row per card;
                          // the one-line description shows only when the screen
                          // is tall enough for all six cards to keep it.
                          className={cn(
                            "grid grid-cols-[auto_1fr] items-center gap-x-2.5 gap-y-1.5 rounded-card border border-surface-line bg-surface-card p-3 text-start sm:p-4 lg:block",
                            OWN_LAYER,
                          )}
                          style={{ opacity: 0 }}
                        >
                          <div className="flex size-8 items-center justify-center rounded-brand bg-brand-subtle text-brand-text sm:size-10">
                            <Icon icon={f.icon} width={20} />
                          </div>
                          <dt className="text-sm font-semibold leading-snug text-content lg:mt-3">{tf(`items.${f.key}.title`)}</dt>
                          <dd className="col-span-2 text-xs leading-relaxed text-content-muted max-lg:[@media(max-height:779px)]:hidden sm:text-sm lg:mt-1">{tf(`items.${f.key}.text`)}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ── The visual layer. Everything below is picture, not text, and
            moves between the halves as ONE transform (sceneRef). Stage
            elements inside are placed in physical pixels computed in JS, so
            they use `left`, not logical `start` — the scenes are never
            mirrored, only the half they sit in. ── */}
        <div ref={sceneRef} className="absolute inset-0 z-10" style={{ visibility: "hidden" }}>
        {/* ── The customer's room, at the end. The phone is held up in it,
            so this sits behind the phone (z 1, phone is z 10+) and is a
            different, cooler room than the studio the product was scanned in.
            Same drawing, different palette — see ROOM_CUSTOMER. ── */}
        <div
          ref={arRoomRef}
          aria-hidden
          className="pointer-events-none absolute top-0"
          style={{
            left: 0,
            zIndex: 1,
            opacity: 0,
            visibility: "hidden",
            ...ROOM_MASK,
          }}
        >
          <RoomScene id="arroom" w={180} h={150} horizon={78} palette={ROOM_CUSTOMER} />
        </div>

        {/* The real table: BARE. The product is standing on it only inside the
            phone. Drawn on the stage rather than inside the room's SVG so it
            can be lined up with the phone's screen exactly, at any viewport —
            inside the room it would be pinned to the room's own viewBox and
            the two tops would part company as the window changed shape. */}
        <div
          ref={arTableRef}
          aria-hidden
          className="pointer-events-none absolute top-0"
          style={{ left: 0, zIndex: 2, opacity: 0, visibility: "hidden" }}
        >
          <TableScene id="stage-table" palette={ROOM_CUSTOMER} />
        </div>

        {/* ── The real world while scanning: the room, and the product
            standing still in it. The phone walks around it. ── */}
        <div
          ref={worldBgRef}
          aria-hidden
          className="pointer-events-none absolute top-0"
          style={{ left: 0, zIndex: 1 }}
        >
          {/* The room itself, edge-faded into the page (ROOM_MASK). Separate
              from the parent so the mask applies to the room alone and leaves
              the orbit path below crisp. */}
          <div
            ref={worldRoomRef}
            className="absolute inset-0"
            style={ROOM_MASK}
          >
            <RoomScene id="world" w={WORLD_VB.w} h={WORLD_VB.h} horizon={WORLD_VB.horizon} />
          </div>
          {/* The path the phone walks around the product. borderRadius 50%,
              NOT rounded-full: on a box far wider than it is tall, a 9999px
              radius caps the ends and leaves the top and bottom dead straight
              — a stadium, which read as a rectangle. 50% is a true ellipse. */}
          <div
            ref={setT("path")}
            className="absolute border-2 border-dashed border-white/80"
            style={{ borderRadius: "50%" }}
          />
        </div>
        {/* dir="ltr" on both viewers, deliberately: model-viewer shares ONE
            WebGL canvas between instances, sized to the largest, and draws a
            smaller view into its top-left corner. In an RTL document a block
            wider than its box overflows to the LEFT, so the phone's viewer
            showed the canvas's empty right-hand side and the shoe vanished
            from the phone in Arabic. The viewers hold no text to mirror. */}
        <div ref={worldShoeRef} aria-hidden dir="ltr" className="pointer-events-none absolute top-0" style={{ left: 0, zIndex: 6 }}>
          {/* @ts-expect-error model-viewer is a custom element */}
          <model-viewer
            src={MODEL_SRC}
            alt=""
            camera-orbit={`${WORLD_THETA}deg 76deg auto`}
            interaction-prompt="none"
            disable-zoom
            disable-pan
            environment-image="neutral"
            shadow-intensity="1.2"
            shadow-softness="0.7"
            style={{
              ...mvFit(mvK),
              background: "transparent",
              "--poster-color": "transparent",
              // No loading bar: the stage stays hidden until the model is in.
              // Safari kept painting it after load, as a grey line by the CTA.
              "--progress-bar-height": "0px",
            }}
          />
        </div>

        {/* ── The phone's body: the shell's outline extruded backwards ── */}
        {Array.from({ length: PHONE_SLICES }, (_, i) => (
          <div
            key={i}
            ref={(el) => {
              phoneSliceRefs.current[i] = el;
            }}
            aria-hidden
            className="pointer-events-none absolute top-0 origin-center"
            style={{ left: 0, zIndex: 9, background: sliceColour(i) }}
          />
        ))}

        {/* ── Phone, back layer: what's on the screen, under the model ── */}
        <div
          ref={phoneBackRef}
          aria-hidden
          className="absolute top-0 z-0 origin-center"
          style={{ left: 0 }}
        >
          <div
            className="absolute overflow-hidden"
            style={{ inset: u(4), borderRadius: u(12), background: K.appDark }}
          >
            {/* Scan: camera feed over a concrete floor */}
            <div ref={setScreen("scan")} className="absolute inset-0">
              {/* The camera looks down at the product: mostly floor, a strip of wall. */}
              <RoomScene
                id="cam"
                w={SCREEN_VB.w}
                h={SCREEN_VB.h}
                horizon={44}
                floorRef={(el) => {
                  scanFloorRef.current = el;
                }}
              />
            </div>

            {/* Processing */}
            <div ref={setScreen("process")} className="absolute inset-0 opacity-0" style={{ background: K.appDark, color: K.appText }}>
              <div style={{ padding: `${u(14)} ${u(6)} 0`, fontSize: u(3.6) }}>
                <p style={{ color: K.brand }}>{tr("phone.cancel")}</p>
                <p className="text-center font-semibold" style={{ fontSize: u(5), marginTop: u(14) }}>
                  {tr("phone.processing")}
                </p>
                <div style={{ marginTop: u(16) }}>
                  <div className="flex justify-between" style={{ fontSize: u(3.2) }}>
                    <span ref={setT("step")}>{tr("phone.status.photos")}</span>
                    <span ref={setT("pct")} dir="ltr">{fmt.number(0, { style: "percent" })}</span>
                  </div>
                  <div className="overflow-hidden rounded-full" style={{ height: u(1.2), marginTop: u(2), background: K.appLine }}>
                    <div ref={setT("bar")} className="h-full rounded-full" style={{ width: "0%", background: K.brand }} />
                  </div>
                  <p style={{ color: K.appMuted, fontSize: u(2.8), marginTop: u(4) }}>{tr("phone.keepRunning")}</p>
                  <p ref={setT("eta")} style={{ color: K.appMuted, fontSize: u(2.8), marginTop: u(1) }} />
                </div>
              </div>
            </div>

            {/* Review: "Model Scanned!" */}
            <div ref={setScreen("review")} className="absolute inset-0 opacity-0" style={{ background: K.appDark, color: K.appText }}>
              <div className="flex flex-col items-center" style={{ paddingTop: u(30) }}>
                <div className="flex items-center justify-center rounded-full" style={{ width: u(18), height: u(18), background: "rgba(34,197,94,0.15)" }}>
                  <Icon icon="solar:verified-check-bold" style={{ color: K.green, width: u(11), height: u(11) }} />
                </div>
                <p className="font-semibold" style={{ fontSize: u(5), marginTop: u(5) }}>{tr("phone.scanned")}</p>
                <p style={{ fontSize: u(3), color: K.appMuted, marginTop: u(1.5) }}>{tr("phone.scannedBody")}</p>
              </div>
              <div className="grid grid-cols-2" style={{ gap: u(3), padding: `${u(10)} ${u(6)} 0` }}>
                {[
                  { k: "preview", icon: "solar:box-minimalistic-linear", c: K.violet },
                  { k: "upload", icon: "solar:cloud-upload-linear", c: K.green },
                  { k: "rescan", icon: "solar:restart-linear", c: K.orange },
                  { k: "discard", icon: "solar:close-circle-linear", c: K.red },
                ].map((o) => (
                  <div
                    key={o.k}
                    ref={o.k === "upload" ? setT("upload") : undefined}
                    className="flex flex-col items-center"
                    style={{ background: K.appCard, borderRadius: u(4), padding: `${u(5)} ${u(2)}` }}
                  >
                    <Icon icon={o.icon} style={{ color: o.c, width: u(7), height: u(7) }} />
                    <p className="font-semibold" style={{ fontSize: u(3.4), marginTop: u(2) }}>{tr(`phone.${o.k}`)}</p>
                    <p style={{ fontSize: u(2.6), color: K.appMuted }}>{tr(`phone.${o.k}Sub`)}</p>
                  </div>
                ))}
              </div>
              <div ref={setT("uploading")} className="opacity-0" style={{ padding: `${u(8)} ${u(6)} 0`, fontSize: u(3) }}>
                <p style={{ color: K.appMuted }}>{tr("phone.uploading")}</p>
                <div className="overflow-hidden rounded-full" style={{ height: u(1.2), marginTop: u(2), background: K.appLine }}>
                  <div ref={setT("uploadBar")} className="h-full rounded-full" style={{ width: "0%", background: K.green }} />
                </div>
              </div>
            </div>

            {/* Share: the product is live, with its QR and link */}
            <div ref={setScreen("share")} className="absolute inset-0 bg-white text-slate-900 opacity-0">
              <div style={{ padding: `${u(14)} ${u(6)} 0` }}>
                <div className="flex items-center justify-between">
                  <p className="font-semibold" style={{ fontSize: u(5) }}>{tr("phone.productName")}</p>
                  <span className="rounded-full font-semibold text-white" style={{ background: K.green, fontSize: u(2.8), padding: `${u(0.8)} ${u(2.6)}` }}>
                    {tr("phone.live")}
                  </span>
                </div>
                <p style={{ fontSize: u(3), color: "#64748b", marginTop: u(1) }}>{tr("phone.productMeta")}</p>
                <div ref={setT("qr")} className="mx-auto opacity-0" style={{ width: u(62), marginTop: u(12) }}>
                  <svg viewBox="0 0 100 100" className="w-full" role="img" aria-label={tr("phone.qrLabel")}>
                    <QrCode x={0} y={0} size={100} />
                  </svg>
                </div>
                <div
                  className="flex items-center justify-between rounded-full"
                  style={{ marginTop: u(10), background: "#f1f5f9", padding: `${u(2.4)} ${u(4)}`, fontSize: u(2.8) }}
                >
                  <span className="truncate" dir="ltr">{API_HOST}/model/name/42</span>
                  <span ref={setT("copied")} className="ms-2 shrink-0 font-semibold opacity-0" style={{ color: K.green }}>
                    {tr("phone.copied")}
                  </span>
                </div>
              </div>
            </div>

            {/* AR: a room, seen through the customer's camera. It MUST be the
                same room the phone is standing in (ROOM_CUSTOMER, drawn behind
                the phone) — that is the whole trick. With the studio palette
                here the camera showed a different room from the one around it,
                which reads as a photo on screen rather than AR. */}
            <div ref={setScreen("ar")} className="absolute inset-0 opacity-0">
              <RoomScene
                id="ar"
                w={SCREEN_VB.w}
                h={SCREEN_VB.h}
                horizon={98}
                palette={ROOM_CUSTOMER}
                table={{ y: TABLE_SCREEN_Y, w: 0.8 }}
              />
            </div>
          </div>
        </div>

        {/* ── The model (one viewer for the whole story) ── */}
        <div
          ref={modelBoxRef}
          aria-hidden
          dir="ltr"
          className="pointer-events-none absolute z-10 origin-center"
          style={{ left: 0, top: 0, width: 0, height: 0 }}
        >
          {/* @ts-expect-error model-viewer is a custom element */}
          <model-viewer
            ref={mvRef}
            src={MODEL_SRC}
            alt={tr("modelAlt")}
            camera-orbit="-25deg 70deg auto"
            interaction-prompt="none"
            disable-zoom
            disable-pan
            environment-image="neutral"
            shadow-intensity="1.1"
            shadow-softness="0.8"
            style={{
              ...mvFit(mvK),
              background: "transparent",
              "--poster-color": "transparent",
              // No loading bar: the stage stays hidden until the model is in.
              // Safari kept painting it after load, as a grey line by the CTA.
              "--progress-bar-height": "0px",
            }}
          />
          <canvas ref={cloudRef} className="absolute inset-0 size-full opacity-0" />
          <div
            ref={meshRef}
            className="absolute inset-0 opacity-0"
            style={{
              backgroundImage: `linear-gradient(${K.brand} 1px, transparent 1px), linear-gradient(90deg, ${K.brand} 1px, transparent 1px)`,
              backgroundSize: "9px 9px",
              maskSize: "100% 100%",
              WebkitMaskSize: "100% 100%",
            }}
          />
          <div
            ref={sweepRef}
            className="absolute inset-x-0 opacity-0"
            style={{ height: "8%", background: `linear-gradient(transparent, ${K.brand}55, transparent)` }}
          />
        </div>

        {/* Photos captured during the scan, flying into processing */}
        {Array.from({ length: SNAP_SLOTS }, (_, i) => (
          <div
            key={i}
            ref={(el) => {
              thumbRefs.current[i] = el;
            }}
            aria-hidden
            className="pointer-events-none absolute top-0 z-20 rounded-md bg-white p-1 opacity-0 shadow-popover"
            style={{ left: 0 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={(el) => {
                thumbImgRefs.current[i] = el;
              }}
              alt=""
              className="block rounded-sm object-cover"
              style={{ width: "var(--thumb-w)", height: "calc(var(--thumb-w) * 1.25)", background: K.concrete1 }}
            />
          </div>
        ))}

        {/* Processing phases */}
        <div ref={chipsRef} className="absolute top-0 z-20 flex flex-wrap justify-center gap-1.5 opacity-0" style={{ left: 0 }}>
          {PROCESS_PHASES.map((ph, i) => (
            <span
              key={ph.key}
              ref={(el) => {
                chipRefs.current[i] = el;
              }}
              data-on="0"
              className="rounded-full border border-surface-line px-2.5 py-1 text-xs font-medium text-content-subtle transition-colors data-[on=1]:border-brand data-[on=1]:bg-brand data-[on=1]:text-content-on-brand data-[on=done]:text-brand-text"
            >
              {tr(`processChips.${ph.key}`)}
            </span>
          ))}
        </div>

        {/* ── Phone, front layer: bezel and HUDs, over the model ── */}
        <div ref={phoneFrontRef} aria-hidden className="pointer-events-none absolute top-0 z-20 origin-center" style={{ left: 0 }}>
          <div
            className="absolute inset-0"
            style={{ borderRadius: u(16), border: `${u(4)} solid ${K.bezel}`, boxShadow: "0 30px 80px -30px rgba(15,23,42,0.45)" }}
          />
          <div className="absolute left-1/2 -translate-x-1/2 rounded-full" style={{ top: u(6), width: u(26), height: u(7), background: K.bezel }} />

          {/* Scan HUD */}
          <div ref={setScreen("scanHud")} className="absolute overflow-hidden text-white" style={{ inset: u(4), borderRadius: u(12) }}>
            <div className="flex justify-between" style={{ padding: `${u(12)} ${u(5)} 0`, fontSize: u(3.2) }}>
              <span className="rounded-full bg-black/55" style={{ padding: `${u(1.2)} ${u(3)}` }}>{tr("phone.cancel")}</span>
              <span ref={setT("next")} className="rounded-full bg-black/55 opacity-0" style={{ padding: `${u(1.2)} ${u(3)}` }}>{tr("phone.next")}</span>
            </div>
            <div className="absolute inset-x-0 text-center font-medium" style={{ top: "30%", fontSize: u(3.4) }}>
              <p ref={setT("moveHint")}>{tr("phone.moveHint")}</p>
              <p ref={setT("keepHint")} className="absolute inset-x-0 top-0 opacity-0">{tr("phone.keepHint")}</p>
              <p ref={setT("doneHint")} className="absolute inset-x-0 top-0 opacity-0">{tr("phone.doneHint")}</p>
            </div>
            {/* Object Capture-style dial around the object's base */}
            <div className="absolute left-1/2 -translate-x-1/2" style={{ top: "47%", width: "90%", perspective: u(120) }}>
              <svg viewBox="0 0 200 200" className="w-full" style={{ transform: "rotateX(72deg)" }}>
                {Array.from({ length: DIAL_TICKS }, (_, i) => {
                  const ang = (i / DIAL_TICKS) * Math.PI * 2 - Math.PI / 2;
                  return (
                    <line
                      key={i}
                      ref={(el) => {
                        tickRefs.current[i] = el;
                      }}
                      // Rounded: server and browser trig differ in the last
                      // digits, which is a hydration mismatch.
                      x1={(100 + Math.cos(ang) * 80).toFixed(2)}
                      y1={(100 + Math.sin(ang) * 80).toFixed(2)}
                      x2={(100 + Math.cos(ang) * 94).toFixed(2)}
                      y2={(100 + Math.sin(ang) * 94).toFixed(2)}
                      stroke="rgba(255,255,255,0.45)"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  );
                })}
                <g ref={dialMarkRef}>
                  <circle cx="100" cy="2" r="4.5" fill="white" />
                </g>
              </svg>
            </div>
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between" style={{ padding: `0 ${u(6)} ${u(9)}` }}>
              <span className="flex items-center rounded-full bg-black/55" style={{ gap: u(1.5), padding: `${u(1.2)} ${u(3)}`, fontSize: u(3) }}>
                <Icon icon="solar:gallery-linear" style={{ width: u(3.6), height: u(3.6) }} />
                <span ref={setT("count")} className="tabular-nums" dir="ltr">0/{TOTAL_PHOTOS}</span>
              </span>
              <span className="rounded-full border-white" style={{ width: u(13), height: u(13), borderWidth: u(1), padding: u(1) }}>
                <span className="block size-full rounded-full bg-white" />
              </span>
            </div>
          </div>

          {/* The phone's back, seen while it is behind the product. */}
          <div
            ref={phoneRearRef}
            className="absolute inset-0 opacity-0"
            style={{ borderRadius: u(16), background: "linear-gradient(160deg, #2a2d33, #121418)", zIndex: 5 }}
          >
            <div
              className="absolute grid grid-cols-2"
              style={{ top: u(7), right: u(7), width: u(34), height: u(34), padding: u(3), gap: u(2), borderRadius: u(9), background: "rgba(255,255,255,0.06)" }}
            >
              {[0, 1, 2].map((k) => (
                <span key={k} className="rounded-full" style={{ background: "radial-gradient(circle at 35% 35%, #3b4250, #05070a 70%)", border: `${u(1)} solid #2c3038` }} />
              ))}
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/icon-white.png" alt="" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-40" style={{ width: u(16) }} />
          </div>

          {/* AR HUD */}
          <div ref={setScreen("arHud")} className="absolute overflow-hidden opacity-0" style={{ inset: u(4), borderRadius: u(12) }}>
            <div
              ref={setT("banner")}
              className="absolute flex items-center bg-white text-slate-900 shadow-popover"
              style={{ top: u(13), left: u(4), right: u(4), borderRadius: u(4), padding: u(3), gap: u(2.5) }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/icon.png" alt="" style={{ width: u(8), height: u(8) }} />
              <div style={{ fontSize: u(2.8), lineHeight: 1.3 }}>
                <p className="font-semibold">{tr("phone.qrDetected")}</p>
                <p style={{ color: "#64748b" }}>{tr("phone.openInAr", { product: tr("phone.productName") })}</p>
              </div>
            </div>
            {/* Opacity on the wrapper: animate-pulse animates opacity itself
                and would override the scroll-driven value. */}
            <div ref={setT("reticle")} className="absolute left-1/2 -translate-x-1/2 opacity-0" style={{ top: "70%", width: "56%", height: "12%" }}>
              <div
                className="size-full animate-pulse rounded-full"
                style={{ border: `${u(0.9)} solid white`, boxShadow: "0 0 0 1px rgba(0,0,0,0.08)" }}
              />
            </div>
            <div ref={setT("arChips")} className="absolute inset-x-0 flex justify-center opacity-0" style={{ bottom: u(9), gap: u(1.5) }}>
              {["place", "move", "scale"].map((k) => (
                <span
                  key={k}
                  ref={setT(`chip-${k}`)}
                  data-on="0"
                  className="rounded-full bg-black/60 text-white transition-colors data-[on=1]:bg-white data-[on=1]:text-slate-900"
                  style={{ fontSize: u(3), padding: `${u(1.2)} ${u(3)}` }}
                >
                  {tr(`phone.${k}`)}
                </span>
              ))}
            </div>
            <div ref={setT("pinch")} className="absolute left-1/2 -translate-x-1/2 text-white opacity-0" style={{ top: "40%" }}>
              <Icon icon="tabler:hand-two-fingers" style={{ width: u(12), height: u(12), filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.4))" }} />
            </div>
          </div>
        </div>

        </div>

        {/* Scroll hint */}
        <div ref={hintRef} aria-hidden className="absolute inset-x-0 bottom-6 z-30 flex flex-col items-center gap-1 text-xs text-content-subtle">
          <Icon icon="solar:mouse-minimalistic-linear" width={22} />
          {tr("scrollHint")}
        </div>
      </div>
      <div id="story-end" tabIndex={-1} className="outline-none" />
    </section>
  );
}
