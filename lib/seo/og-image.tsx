import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

// Brand colours (ROADMAP.md section 2). Wine is never used on navy.
const NAVY = "#05014A";
const PRIMARY = "#0A0195";
const ON_DARK_MUTED = "#C7C9E8";

async function loadFont(file: string) {
  try {
    return await readFile(join(process.cwd(), "assets", "fonts", file));
  } catch {
    return null; // Not added yet: fall back to the default font.
  }
}

// Read once per server instance (see assets/fonts/README.md).
const fontsPromise = Promise.all([loadFont("Manrope-ExtraBold.ttf"), loadFont("Inter-Medium.ttf")]);

/** Branded 1200×630 share image: wordmark, optional eyebrow, title, subtitle, domain. */
export async function renderOgImage({
  eyebrow,
  title,
  subtitle,
  domain = "kojobyte.com",
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  domain?: string;
}) {
  const [manrope, inter] = await fontsPromise;
  const fonts = [
    ...(manrope ? [{ name: "Manrope", data: manrope, weight: 800 as const, style: "normal" as const }] : []),
    ...(inter ? [{ name: "Inter", data: inter, weight: 500 as const, style: "normal" as const }] : []),
  ];
  const heading = manrope ? "Manrope" : undefined;
  const body = inter ? "Inter" : undefined;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: NAVY,
          color: "#FFFFFF",
          padding: "72px 80px",
          fontFamily: body,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: heading, fontSize: 40, fontWeight: 800, letterSpacing: 3 }}>KOJOBYTE</div>
          <div style={{ fontSize: 16, letterSpacing: 9, color: ON_DARK_MUTED, marginTop: 6 }}>TECHNOLOGIES</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          {eyebrow ? (
            <div style={{ fontSize: 26, color: ON_DARK_MUTED, letterSpacing: 2, marginBottom: 20 }}>{eyebrow.toUpperCase()}</div>
          ) : null}
          <div
            style={{
              fontFamily: heading,
              fontSize: title.length > 40 ? 64 : 80,
              fontWeight: 800,
              lineHeight: 1.08,
              maxWidth: 1000,
            }}
          >
            {title}
          </div>
          {subtitle ? (
            <div style={{ fontSize: 30, color: ON_DARK_MUTED, marginTop: 28, maxWidth: 960, lineHeight: 1.35 }}>
              {subtitle.length > 140 ? `${subtitle.slice(0, 137)}…` : subtitle}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ width: 120, height: 8, background: PRIMARY, borderRadius: 4, border: "1px solid #3D37C4" }} />
          <div style={{ fontSize: 26, color: ON_DARK_MUTED }}>{domain}</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: fonts.length ? fonts : undefined },
  );
}
