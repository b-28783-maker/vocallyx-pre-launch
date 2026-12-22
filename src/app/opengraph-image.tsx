import { ImageResponse } from "next/og";

export const alt = "Vocallyx: AI calling assistant for call centers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#1D3FD1",
          color: "white",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 700, marginBottom: 38 }}>
          Vocallyx
        </div>
        <div
          style={{
            maxWidth: 1000,
            fontSize: 76,
            lineHeight: 1.12,
            fontWeight: 800,
            letterSpacing: "-3px",
          }}
        >
          AI makes the calls. You close the deals.
        </div>
        <div style={{ fontSize: 27, marginTop: 32 }}>
          AI calling assistant for call centers
        </div>
      </div>
    ),
    size,
  );
}
