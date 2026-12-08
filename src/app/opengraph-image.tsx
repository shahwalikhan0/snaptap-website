import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { LIGHT } from "./utils/tokens";

export const alt = "SnapTap: your products, in your customers' space";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The link-preview image for every page that doesn't set its own (the brand
 * showcase uses the brand's logo). The metadata used to point at
 * /assets/hero-bg.jpg, which doesn't exist, so shared links had no picture.
 *
 * Colours come from `LIGHT`: an image can't read CSS variables, and a preview
 * card is always drawn light.
 */
export default async function OpengraphImage() {
  const icon = await readFile(join(process.cwd(), "public/assets/icon.png"));
  const iconSrc = `data:image/png;base64,${icon.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: LIGHT.card,
          backgroundImage: `radial-gradient(circle at 100% 0%, ${LIGHT.brandSubtle} 0%, ${LIGHT.card} 55%)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img */}
          <img src={iconSrc} width={64} height={64} alt="" />
          <span style={{ fontSize: 40, fontWeight: 600, color: LIGHT.content }}>SnapTap</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 68, fontWeight: 600, lineHeight: 1.1, color: LIGHT.content, maxWidth: 1000 }}>
            Let customers see your products in their own space.
          </div>
          <div style={{ fontSize: 28, color: LIGHT.contentMuted }}>
            Scan with an iPhone · Share a QR code · AR on iPhone and Android
          </div>
        </div>
      </div>
    ),
    size,
  );
}
