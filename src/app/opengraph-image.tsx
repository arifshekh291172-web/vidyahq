import { ImageResponse } from "next/og";

export const alt = "VidyaHQ — Institute Portal & Free Student Tools";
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
          justifyContent: "space-between",
          padding: "72px",
          background:
            "radial-gradient(circle at 85% 15%, rgba(99,91,255,0.45), transparent 48%), radial-gradient(circle at 12% 88%, rgba(34,199,169,0.28), transparent 45%), #0B1020",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 16,
              background: "linear-gradient(135deg, #635BFF, #8B5CF6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            V
          </div>
          <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>
            VidyaHQ
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: -2,
              maxWidth: 960,
            }}
          >
            Institute Portal &amp; Free Student Calculators
          </div>
          <div style={{ fontSize: 28, color: "#A5B4FC", maxWidth: 880 }}>
            Percentage · 75% Attendance Target · CGPA Converter · Exam Countdown · Study Guides
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            color: "#94A3B8",
          }}
        >
          <span>vidyahq.onrender.com</span>
          <span>Free Tools · No Login Needed</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

