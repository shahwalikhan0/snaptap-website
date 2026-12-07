/**
 * The three Snap / Tap / Experience scenes, drawn for the dark slider
 * (#020d14). 4:3, matching the slot's `aspect-[4/3]` exactly, so nothing is
 * cropped — unlike the 1024×1024 photos these replaced, which were square and
 * lost their top and bottom to `object-cover`.
 *
 * The same chair appears in all three, deliberately: it is scanned, then
 * previewed, then placed. That continuity is the story the three slides tell.
 *
 * No text anywhere in the markup. Words baked into a picture cannot be
 * translated or read aloud — the defect that made the old marketplace.jpg
 * unusable — so every label here is geometry.
 */
import {
  Scene,
  Phone,
  ArCorners,
  ContactShadow,
  QrCode,
  Chair,
  C,
  SceneProps,
} from "./primitives";

/**
 * Object tones for the dark scenes. A product lit only by a phone in a dim
 * room still has to separate from a #020d14 backdrop, so these sit well above
 * the surface tones rather than alongside them — the first pass used the
 * surface colours and the chair disappeared into the floor.
 */
const OBJ = {
  body: "#3a6076",
  shade: "#24404f",
  legs: "#4d7a92",
} as const;

/** Faint converging floor grid. Sells depth without a literal perspective box. */
function FloorGrid({ y = 430, vpx = 400 }: { y?: number; vpx?: number }) {
  const lines = [];
  for (let i = -6; i <= 6; i++) {
    lines.push(
      <line
        key={`v${i}`}
        x1={vpx + i * 38}
        y1={y}
        x2={vpx + i * 190}
        y2={600}
        stroke={C.nightLine}
        strokeWidth={1}
      />,
    );
  }
  for (let i = 0; i < 6; i++) {
    const yy = y + Math.pow(i / 5, 1.9) * 170;
    lines.push(
      <line key={`h${i}`} x1={0} y1={yy} x2={800} y2={yy} stroke={C.nightLine} strokeWidth={1} />,
    );
  }
  return <g opacity={0.5}>{lines}</g>;
}

function NightBackdrop({ id }: { id: string }) {
  return (
    <>
      <rect width={800} height={600} fill={C.night} />
      <radialGradient id={`${id}-glow`} cx="50%" cy="45%" r="60%">
        <stop offset="0%" stopColor={C.blueDark} stopOpacity={0.32} />
        <stop offset="100%" stopColor={C.blueDark} stopOpacity={0} />
      </radialGradient>
      <rect width={800} height={600} fill={`url(#${id}-glow)`} />
    </>
  );
}

/* ── 01 · Snap ─────────────────────────────────────────────────────────────
   A capture in progress: depth samples accumulating on the real chair, and
   the mesh recovered so far on the phone. The old photo showed a finished
   glowing wireframe, which depicts a result rather than the act of scanning. */
export function ScanVisual({ className, title }: SceneProps) {
  const id = "snap";
  // Depth samples on a fixed lattice — Math.random() here would differ between
  // the server and client renders and trip a hydration mismatch.
  const dots = [];
  for (let r = 0; r < 12; r++) {
    for (let c = 0; c < 9; c++) {
      if ((r * 3 + c * 5) % 4 === 0) continue;
      dots.push(
        <circle
          key={`${r}-${c}`}
          cx={150 + c * 25 + (r % 2) * 9}
          cy={212 + r * 22}
          r={1.9}
          fill={C.blue}
          opacity={0.3 + ((r * c) % 5) * 0.13}
        />,
      );
    }
  }

  return (
    <Scene viewBox="0 0 800 600" title={title} className={className}>
      <NightBackdrop id={id} />
      <FloorGrid vpx={290} />

      <ContactShadow cx={248} cy={476} rx={140} ry={28} id={`${id}-sh`} />
      <Chair x={132} y={198} scale={2.3} body={OBJ.body} shade={OBJ.shade} legs={OBJ.legs} />
      <g opacity={0.9}>{dots}</g>
      <ArCorners x={118} y={186} w={258} h={300} color={C.blue} len={26} />

      {/* The sweep itself — one soft band, not a fan of lasers. */}
      <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={C.blue} stopOpacity={0} />
        <stop offset="50%" stopColor={C.blue} stopOpacity={0.5} />
        <stop offset="100%" stopColor={C.blue} stopOpacity={0} />
      </linearGradient>
      <rect x={114} y={300} width={266} height={56} fill={`url(#${id}-beam)`} />
      <line x1={114} y1={328} x2={380} y2={328} stroke={C.blue} strokeWidth={2.25} />

      {/* Capture cone from the phone, three edges only. */}
      <g stroke={C.blueDark} strokeWidth={1.5} opacity={0.4} fill="none">
        <path d="M508 292 L380 210" />
        <path d="M508 322 L380 474" />
        <path d="M508 306 L384 330" strokeDasharray="5 7" />
      </g>

      <Phone x={500} y={122} w={220} h={376} rotate={-7} dark id={`${id}-ph`}>
        {({ sw, sh }) => (
          <>
            <rect width={sw} height={sh} fill={C.night} />
            <ArCorners
              x={sw * 0.1}
              y={sh * 0.13}
              w={sw * 0.8}
              h={sh * 0.62}
              color={C.blue}
              len={16}
              sw={2}
            />
            {/* the same geometry as the chair in front of the lens */}
            <Chair x={sw * 0.19} y={sh * 0.19} scale={1.22} variant="wire" wire={C.blue} />
            {/* capture progress — a pill, mirroring the real UI's shape language */}
            <rect x={sw * 0.12} y={sh * 0.85} width={sw * 0.76} height={7} rx={3.5} fill={C.nightLine} />
            <rect x={sw * 0.12} y={sh * 0.85} width={sw * 0.76 * 0.68} height={7} rx={3.5} fill={C.blue} />
          </>
        )}
      </Phone>
    </Scene>
  );
}

/* ── 02 · Tap ──────────────────────────────────────────────────────────────
   The QR is the whole proposition of this slide ("no app download"), so it is
   a primary object in the frame rather than a detail on a shelf. */
export function TapVisual({ className, title }: SceneProps) {
  const id = "tap";
  return (
    <Scene viewBox="0 0 800 600" title={title} className={className}>
      <NightBackdrop id={id} />
      <FloorGrid y={452} vpx={430} />

      {/* Swing tag carrying the code. */}
      <g transform="rotate(-5 236 320)">
        <ContactShadow cx={236} cy={470} rx={116} ry={22} id={`${id}-sh`} />
        <rect x={140} y={186} width={192} height={254} rx={18} fill={C.white} />
        <circle cx={236} cy={212} r={9} fill={C.night} />
        <QrCode x={162} y={240} size={148} color={C.ink} bg={C.white} />
        {/* product line + price, as bars rather than words */}
        <rect x={162} y={404} width={96} height={9} rx={4.5} fill={C.slate200} />
        <rect x={266} y={404} width={44} height={9} rx={4.5} fill={C.blueDark} />
        {/* The tap lands here, on the code — that is what the copy describes.
            It was on the phone, at the bottom centre, where a circle reads as
            a shutter button rather than as a finger. */}
        <circle cx={236} cy={314} r={16} fill={C.blueDark} opacity={0.9} />
        <circle cx={236} cy={314} r={30} fill="none" stroke={C.blue} strokeWidth={2.5} opacity={0.65} />
        <circle cx={236} cy={314} r={46} fill="none" stroke={C.blue} strokeWidth={2} opacity={0.3} />
      </g>

      {/* Scan link: an arc from the tag to the phone. */}
      <path
        d="M348 292 Q448 224 516 280"
        stroke={C.blue}
        strokeWidth={2}
        strokeDasharray="7 9"
        fill="none"
        opacity={0.8}
      />
      <circle cx={348} cy={292} r={4.5} fill={C.blue} />

      <Phone x={500} y={116} w={228} h={392} rotate={6} dark id={`${id}-ph`}>
        {({ sw, sh }) => (
          <>
            <rect width={sw} height={sh} fill={C.night} />
            {/* camera feed: a hinted floor behind the placed product */}
            <rect y={sh * 0.58} width={sw} height={sh * 0.42} fill={C.night2} />
            <line x1={0} y1={sh * 0.58} x2={sw} y2={sh * 0.58} stroke={C.nightLine} strokeWidth={1.5} />
            <ContactShadow
              cx={sw / 2}
              cy={sh * 0.72}
              rx={70}
              ry={15}
              id={`${id}-psh`}
              color={C.blue}
              opacity={0.55}
            />
            <Chair x={sw / 2 - 62} y={sh * 0.24} scale={1.24} />
            <ArCorners
              x={sw * 0.12}
              y={sh * 0.21}
              w={sw * 0.76}
              h={sh * 0.56}
              color={C.blue}
              len={15}
              sw={2}
            />
            {/* "no app download" — a browser chrome bar, not an app's. */}
            <rect
              x={sw * 0.1}
              y={sh * 0.87}
              width={sw * 0.8}
              height={18}
              rx={9}
              fill={C.night3}
            />
            <circle cx={sw * 0.17} cy={sh * 0.87 + 9} r={3.5} fill={C.blue} />
            <rect x={sw * 0.23} y={sh * 0.87 + 6} width={sw * 0.44} height={6} rx={3} fill={C.nightLine} />
          </>
        )}
      </Phone>
    </Scene>
  );
}

/* ── 03 · Experience ───────────────────────────────────────────────────────
   No phone in frame. The point of this slide is the product standing in the
   customer's actual room at true scale, so the device would only get between
   the reader and that. The dimension lines carry "true-to-scale" without a
   caption. */
export function ExperienceVisual({ className, title }: SceneProps) {
  const id = "exp";
  return (
    <Scene viewBox="0 0 800 600" title={title} className={className}>
      <NightBackdrop id={id} />

      {/* Room shell */}
      <rect y={92} width={800} height={326} fill={C.night2} />
      <rect y={418} width={800} height={182} fill={C.night3} />
      <line x1={0} y1={418} x2={800} y2={418} stroke={C.nightLine} strokeWidth={2} />

      {/* Window, and the light it throws onto the floor */}
      <rect x={62} y={140} width={162} height={192} rx={6} fill={C.night} />
      <rect x={62} y={140} width={162} height={192} rx={6} fill="none" stroke={C.nightLine} strokeWidth={2} />
      <line x1={143} y1={140} x2={143} y2={332} stroke={C.nightLine} strokeWidth={2} />
      <line x1={62} y1={236} x2={224} y2={236} stroke={C.nightLine} strokeWidth={2} />
      <linearGradient id={`${id}-light`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor={C.blue} stopOpacity={0.15} />
        <stop offset="100%" stopColor={C.blue} stopOpacity={0} />
      </linearGradient>
      <path d="M70 418 L232 418 L330 600 L76 600 Z" fill={`url(#${id}-light)`} />

      {/* A side table, so the chair's size reads against something familiar */}
      <rect x={660} y={360} width={110} height={11} rx={5.5} fill={C.night3} />
      <rect x={660} y={360} width={110} height={11} rx={5.5} fill="none" stroke={C.nightLine} strokeWidth={1.5} />
      <path d="M674 371 L670 452 M756 371 L760 452" stroke={C.nightLine} strokeWidth={6} strokeLinecap="round" />

      {/* Rug, to seat the chair in the room rather than float it */}
      <ellipse cx={420} cy={500} rx={238} ry={64} fill={C.night2} opacity={0.9} />
      <ellipse cx={420} cy={500} rx={238} ry={64} fill="none" stroke={C.nightLine} strokeWidth={1.5} />

      {/* The placed product */}
      <ContactShadow cx={418} cy={496} rx={136} ry={30} id={`${id}-sh`} />
      <ellipse
        cx={418}
        cy={496}
        rx={122}
        ry={27}
        fill="none"
        stroke={C.blue}
        strokeWidth={2}
        strokeDasharray="8 8"
        opacity={0.8}
      />
      <Chair x={302} y={222} scale={2.35} />
      <ArCorners x={288} y={210} w={262} h={302} color={C.blue} len={24} />

      {/* Height and footprint dimensions, ticked at both ends. Measurement,
          no caption — a number here would be untranslatable and, worse, wrong
          for every product that isn't this chair. */}
      <g stroke={C.blue} strokeWidth={1.75} opacity={0.85}>
        <line x1={584} y1={222} x2={584} y2={494} />
        <line x1={574} y1={222} x2={594} y2={222} />
        <line x1={574} y1={494} x2={594} y2={494} />
      </g>
      <g stroke={C.blue} strokeWidth={1.75} opacity={0.6}>
        <line x1={288} y1={540} x2={550} y2={540} />
        <line x1={288} y1={530} x2={288} y2={550} />
        <line x1={550} y1={530} x2={550} y2={550} />
      </g>
    </Scene>
  );
}
