import { ImageResponse } from "next/og";

// Social preview card (Open Graph and Twitter/X), rendered once at build time.
export const ogSize = { width: 1200, height: 630 };
export const ogAlt = "KILN — Independent Digital Studio. Brand, web and product design.";

export function ogCard() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#080808",
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(198,255,0,0.22), rgba(8,8,8,0) 45%)",
          color: "#F5F5F0",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 22, height: 22, borderRadius: 999, background: "#C6FF00" }} />
          <div style={{ fontSize: 30, letterSpacing: 6, color: "#A1A1AA" }}>INDEPENDENT DIGITAL STUDIO</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {/* The bundled font has one weight; a stroke gives the wordmark its heavier look. */}
          <div style={{ fontSize: 196, letterSpacing: -4, lineHeight: 1, WebkitTextStroke: "7px #F5F5F0" }}>KILN</div>
          <div style={{ marginTop: 32, fontSize: 40, color: "#A1A1AA" }}>Brand, web and product design.</div>
        </div>
        <div style={{ display: "flex", height: 6, width: 160, background: "#C6FF00", borderRadius: 999 }} />
      </div>
    ),
    ogSize,
  );
}
