import { ImageResponse } from "next/og"

export const alt = "Bella Institute"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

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
          padding: 80,
          background: "linear-gradient(135deg, #0f3d45 0%, #3b8a9a 100%)",
          color: "white",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 4, textTransform: "uppercase", opacity: 0.85 }}>Bella Institute</div>
        <div style={{ fontSize: 72, fontWeight: 700, marginTop: 16, lineHeight: 1.1 }}>
          Quality Education for Tomorrow&apos;s Leaders
        </div>
        <div style={{ fontSize: 28, marginTop: 24, opacity: 0.9 }}>IGCSE revision and professional CPD courses</div>
      </div>
    ),
    size,
  )
}
