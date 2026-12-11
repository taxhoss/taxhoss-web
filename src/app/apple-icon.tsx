import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FFFFFF",
          border: "8px solid #141413",
          borderRadius: 38,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 38,
            fontWeight: 700,
            letterSpacing: "0.28em",
            paddingLeft: "0.28em",
            lineHeight: 1,
            color: "#141413",
          }}
        >
          TAX
        </div>
        <div
          style={{
            width: 108,
            height: 4,
            backgroundColor: "#E5E4DF",
            marginTop: 12,
            marginBottom: 12,
          }}
        />
        <div
          style={{
            display: "flex",
            fontSize: 35,
            fontWeight: 700,
            letterSpacing: "0.12em",
            paddingLeft: "0.12em",
            lineHeight: 1,
            color: "#1F6B4E",
          }}
        >
          HOSS
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
