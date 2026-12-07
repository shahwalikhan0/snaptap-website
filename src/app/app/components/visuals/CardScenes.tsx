/**
 * Scenes for the light sections: the three "One Platform. Multiple AR
 * Solutions." cards and the CoreValue panel.
 *
 * The card scenes are 2:1 to match their `h-48` slot almost exactly, so
 * `slice` has nothing to crop. The photos they replaced were 384×256 to
 * 618×389 in that same slot — an upscale on any retina display, which is why
 * they looked soft — and marketplace.jpg additionally had its marketing copy
 * baked into the pixels, where it could not be translated, could not be read
 * by a screen reader, and was being sliced in half by `object-cover`.
 *
 * Surfaces here deliberately echo the real product UI — hairline borders,
 * generous corners, pill-shaped actions — so the illustrations look like the
 * thing being sold rather than like clip art of it.
 */
import { Scene, ArCorners, ContactShadow, QrCode, Chair, C, SceneProps } from "./primitives";

/** Window chrome. Says "this runs in a browser" in one shape. */
function BrowserChrome({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <g>
      <circle cx={x + 22} cy={y + 19} r={4.5} fill={C.slate200} />
      <circle cx={x + 38} cy={y + 19} r={4.5} fill={C.slate200} />
      <circle cx={x + 54} cy={y + 19} r={4.5} fill={C.slate200} />
      <rect x={x + 76} y={y + 11} width={w - 100} height={16} rx={8} fill={C.slate100} />
    </g>
  );
}

/** A catalog tile: thumbnail, two text bars, and the AR marker. */
function ProductTile({ x, y, w = 196, h = 112 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={12} fill={C.slate50} stroke={C.slate200} strokeWidth={1.5} />
      <rect x={x + 10} y={y + 10} width={w - 20} height={h - 46} rx={8} fill={C.white} />
      <Chair x={x + w / 2 - 22} y={y + 14} scale={0.44} body={C.slate200} shade={C.slate100} legs={C.slate400} />
      <rect x={x + 12} y={y + h - 28} width={w * 0.44} height={7} rx={3.5} fill={C.slate200} />
      <rect x={x + 12} y={y + h - 15} width={w * 0.26} height={6} rx={3} fill={C.slate100} />
      {/* AR marker — a pill, matching the badge shape used across the app */}
      <rect x={x + w - 42} y={y + h - 30} width={32} height={16} rx={8} fill={C.blueDark} />
      <path
        d="M0 5 L5 0 L10 5 L10 11 L5 14 L0 11 Z"
        transform={`translate(${x + w - 37} ${y + h - 29}) scale(0.78)`}
        fill="none"
        stroke={C.white}
        strokeWidth={1.4}
      />
    </g>
  );
}

function LightBackdrop() {
  return <rect width={800} height={400} fill={C.slate50} />;
}

/* ── Marketplace Platform ──────────────────────────────────────────────────
   A catalog of listings on one side, a customer seeing one of them in their
   own room on the other — which is the loop the bullet list describes. */
export function MarketplaceVisual({ className, title }: SceneProps) {
  const id = "mkt";
  return (
    <Scene viewBox="0 0 800 400" title={title} className={className}>
      <LightBackdrop />

      <rect x={36} y={34} width={474} height={332} rx={20} fill={C.white} stroke={C.slate200} strokeWidth={2} />
      <BrowserChrome x={36} y={34} w={474} />
      <line x1={36} y1={72} x2={510} y2={72} stroke={C.slate200} strokeWidth={1.5} />
      <ProductTile x={60} y={92} />
      <ProductTile x={272} y={92} />
      <ProductTile x={60} y={222} />
      <ProductTile x={272} y={222} />

      {/* the listing a customer opened */}
      <path
        d="M512 196 Q560 150 592 176"
        stroke={C.blueDark}
        strokeWidth={2}
        strokeDasharray="6 8"
        fill="none"
        opacity={0.7}
      />

      <rect x={592} y={22} width={176} height={356} rx={26} fill={C.ink} />
      <rect x={602} y={32} width={156} height={336} rx={18} fill={C.white} />
      <rect x={602} y={232} width={156} height={136} fill={C.slate100} />
      <line x1={602} y1={232} x2={758} y2={232} stroke={C.slate200} strokeWidth={1.5} />
      <ContactShadow cx={680} cy={282} rx={56} ry={13} id={`${id}-sh`} color={C.ink} opacity={0.22} />
      <Chair x={644} y={126} scale={0.72} />
      <ArCorners x={630} y={118} w={100} h={176} color={C.blueDark} len={14} sw={2} />
    </Scene>
  );
}

/* ── Restaurant Menu Virtualization ────────────────────────────────────────
   A printed menu is the thing that already exists in the restaurant; the QR
   on it is the only change. So the menu is the anchor and the dish is what
   comes out of it. */
export function MenuVisual({ className, title }: SceneProps) {
  const id = "menu";
  return (
    <Scene viewBox="0 0 800 400" title={title} className={className}>
      <LightBackdrop />
      {/* table surface */}
      <rect y={286} width={800} height={114} fill={C.slate100} />
      <line x1={0} y1={286} x2={800} y2={286} stroke={C.slate200} strokeWidth={2} />

      {/* the menu */}
      <g transform="rotate(-3 220 200)">
        <ContactShadow cx={220} cy={352} rx={120} ry={18} id={`${id}-sh`} color={C.ink} opacity={0.14} />
        <rect x={96} y={40} width={248} height={312} rx={16} fill={C.white} stroke={C.slate200} strokeWidth={2} />
        {/* heading rule */}
        <rect x={122} y={68} width={92} height={10} rx={5} fill={C.ink} />
        <line x1={122} y1={92} x2={318} y2={92} stroke={C.slate200} strokeWidth={1.5} />
        {/* dish lines: name on the left, price on the right */}
        {[112, 142, 172, 202].map((y, i) => (
          <g key={y}>
            <rect x={122} y={y} width={i === 1 ? 128 : 108} height={8} rx={4} fill={C.slate200} />
            <rect x={286} y={y} width={32} height={8} rx={4} fill={C.slate400} />
          </g>
        ))}
        <QrCode x={162} y={240} size={92} color={C.ink} bg={C.white} />
      </g>

      <path
        d="M366 206 Q452 150 528 186"
        stroke={C.blueDark}
        strokeWidth={2}
        strokeDasharray="6 8"
        fill="none"
        opacity={0.7}
      />

      {/* The dish, rendered above the table. It is built up in layers — rim,
          well, then food with height — because the first pass was a flat
          ellipse with a blue smear on it and read as a logo, not a plate. */}
      <ContactShadow cx={598} cy={330} rx={116} ry={22} id={`${id}-dsh`} color={C.blueDark} opacity={0.22} />
      <ellipse cx={598} cy={288} rx={110} ry={36} fill={C.white} stroke={C.slate200} strokeWidth={2} />
      <ellipse cx={598} cy={284} rx={78} ry={25} fill={C.slate50} stroke={C.slate200} strokeWidth={1.2} />
      {/* a mound of food with a visible side, so it has volume */}
      <path
        d="M556 280 Q560 248 598 244 Q636 248 640 280 Q620 292 598 292 Q576 292 556 280 Z"
        fill={C.blueDark}
      />
      <path
        d="M556 280 Q576 292 598 292 Q620 292 640 280 L639 288 Q620 300 598 300 Q576 300 557 288 Z"
        fill={C.blueDeep}
      />
      {/* garnish */}
      <circle cx={578} cy={258} r={7} fill={C.blue} />
      <circle cx={616} cy={262} r={5.5} fill={C.blue} opacity={0.8} />
      <path
        d="M598 244 Q604 230 616 228"
        stroke={C.blue}
        strokeWidth={3.5}
        strokeLinecap="round"
        fill="none"
      />
      <ArCorners x={476} y={226} w={244} h={88} color={C.blueDark} len={18} sw={2.25} />
    </Scene>
  );
}

/* ── Business Product Virtualization ───────────────────────────────────────
   The bullet that matters most here is "embed AR directly inside existing
   e-commerce websites", so the product is shown breaking out of a product
   page rather than standing on its own. */
export function BusinessVisual({ className, title }: SceneProps) {
  const id = "biz";
  return (
    <Scene viewBox="0 0 800 400" title={title} className={className}>
      <LightBackdrop />

      <rect x={36} y={40} width={498} height={320} rx={20} fill={C.white} stroke={C.slate200} strokeWidth={2} />
      <BrowserChrome x={36} y={40} w={498} />
      <line x1={36} y1={78} x2={534} y2={78} stroke={C.slate200} strokeWidth={1.5} />

      {/* product page: gallery left, detail right */}
      <rect x={62} y={104} width={186} height={200} rx={12} fill={C.slate50} stroke={C.slate200} strokeWidth={1.5} />
      <Chair x={117} y={140} scale={0.78} body={C.slate200} shade={C.slate100} legs={C.slate400} />

      <rect x={272} y={110} width={168} height={12} rx={6} fill={C.ink} />
      <rect x={272} y={134} width={122} height={9} rx={4.5} fill={C.slate200} />
      <rect x={272} y={168} width={64} height={14} rx={7} fill={C.blueDeep} />
      <rect x={272} y={200} width={198} height={7} rx={3.5} fill={C.slate100} />
      <rect x={272} y={214} width={176} height={7} rx={3.5} fill={C.slate100} />
      {/* the embed itself: a pill CTA, same shape as the real app's buttons */}
      <rect x={272} y={248} width={158} height={38} rx={19} fill={C.blueDark} />
      <path
        d="M0 6 L6 0 L12 6 L12 14 L6 18 L0 14 Z"
        transform="translate(292 258)"
        fill="none"
        stroke={C.white}
        strokeWidth={1.8}
      />
      <rect x={314} y={263} width={96} height={8} rx={4} fill={C.white} opacity={0.92} />

      {/* and the model coming out of the page */}
      <ContactShadow cx={638} cy={332} rx={116} ry={24} id={`${id}-sh`} color={C.ink} opacity={0.2} />
      <Chair x={566} y={122} scale={1.72} />
      <ArCorners x={552} y={112} w={176} h={226} color={C.blueDark} len={20} sw={2.5} />
    </Scene>
  );
}

/* ── CoreValue panel ───────────────────────────────────────────────────────
   4:3, and brighter than the card scenes because it carries the section on
   its own. The lower-left is kept plain: the component lays a dark gradient
   and a white caption over that corner. */
export function RoomVisual({ className, title }: SceneProps) {
  const id = "room";
  return (
    <Scene viewBox="0 0 800 600" title={title} className={className}>
      <rect width={800} height={600} fill={C.slate50} />
      <rect y={404} width={800} height={196} fill={C.slate100} />
      <line x1={0} y1={404} x2={800} y2={404} stroke={C.slate200} strokeWidth={2} />

      {/* window */}
      <rect x={70} y={92} width={196} height={210} rx={8} fill={C.white} stroke={C.slate200} strokeWidth={2.5} />
      <line x1={168} y1={92} x2={168} y2={302} stroke={C.slate200} strokeWidth={2.5} />
      <line x1={70} y1={197} x2={266} y2={197} stroke={C.slate200} strokeWidth={2.5} />

      {/* a potted plant, for a second object at known human scale. Drawn as
          massed leaves rather than three strokes — the stroke version read as
          an aerial rather than a plant. */}
      <path d="M662 404 L670 330 L714 330 L722 404 Z" fill={C.slate200} />
      <rect x={664} y={322} width={56} height={12} rx={4} fill={C.slate400} opacity={0.5} />
      <g fill={C.blueDeep} opacity={0.45}>
        <ellipse cx={670} cy={288} rx={15} ry={27} transform="rotate(-28 670 288)" />
        <ellipse cx={714} cy={292} rx={14} ry={25} transform="rotate(26 714 292)" />
        <ellipse cx={692} cy={268} rx={13} ry={30} />
        <ellipse cx={678} cy={312} rx={12} ry={20} transform="rotate(-14 678 312)" />
        <ellipse cx={708} cy={314} rx={11} ry={19} transform="rotate(16 708 314)" />
      </g>

      {/* rug */}
      <ellipse cx={430} cy={486} rx={252} ry={68} fill={C.white} />
      <ellipse cx={430} cy={486} rx={252} ry={68} fill="none" stroke={C.slate200} strokeWidth={2} />
      <ellipse cx={430} cy={486} rx={210} ry={54} fill="none" stroke={C.slate200} strokeWidth={1.5} />

      {/* the product, placed */}
      <ContactShadow cx={428} cy={482} rx={142} ry={30} id={`${id}-sh`} color={C.ink} opacity={0.28} />
      <ellipse
        cx={428}
        cy={482}
        rx={126}
        ry={28}
        fill="none"
        stroke={C.blueDark}
        strokeWidth={2.5}
        strokeDasharray="9 9"
        opacity={0.8}
      />
      <Chair x={308} y={204} scale={2.4} />
      <ArCorners x={292} y={192} w={272} h={312} color={C.blueDark} len={26} sw={3} />

      {/* true-scale measurement */}
      <g stroke={C.blueDark} strokeWidth={2} opacity={0.85}>
        <line x1={600} y1={204} x2={600} y2={480} />
        <line x1={589} y1={204} x2={611} y2={204} />
        <line x1={589} y1={480} x2={611} y2={480} />
      </g>
    </Scene>
  );
}
