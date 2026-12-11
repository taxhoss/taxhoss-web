import { ImageResponse } from "next/og";
import { SITE_CONFIG } from "@/lib/config";

export const alt = `TaxHoss — Tax Transmission Hub for AI Agents`;
export const size = {
  width: 1200,
  height: 630,
};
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
          backgroundColor: "#FFFFFF",
          padding: "64px 72px",
          color: "#111111",
        }}
      >
        {/* Top Row: Brand + Price Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                backgroundColor: "#111111",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: "-0.05em",
              }}
            >
              TH
            </div>
            <span
              style={{
                fontSize: 28,
                fontWeight: 600,
                letterSpacing: "-0.03em",
                color: "#111111",
              }}
            >
              TaxHoss
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              borderRadius: 999,
              border: "1px solid #EAEAE6",
              backgroundColor: "#F7F7F5",
              padding: "10px 20px",
              fontSize: 22,
              fontWeight: 600,
              color: "#1F6B4E",
            }}
          >
            <span>{`${SITE_CONFIG.priceDisplay} flat per Form 7004`}</span>
          </div>
        </div>

        {/* Center Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            maxWidth: 960,
          }}
        >
          <div
            style={{
              fontSize: 74,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.045em",
              color: "#111111",
            }}
          >
            Tax Transmission Hub for AI Agents.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 30,
              lineHeight: 1.4,
              color: "#666666",
            }}
          >
            {`Free live Form 7004 validation & sandbox API. ${SITE_CONFIG.priceDisplay} flat retail filings via hosted browser handoff, plus self-serve API/MCP for platforms.`}
          </div>
        </div>

        {/* Bottom Metadata Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #EAEAE6",
            paddingTop: 28,
            fontSize: 22,
            color: "#666666",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
            }}
          >
            <span>Code 09 · 1065</span>
            <span>Code 25 · 1120-S</span>
            <span>Code 12 · 1120</span>
          </div>
          <span style={{ color: "#111111", fontWeight: 600 }}>
            www.taxhoss.com
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
