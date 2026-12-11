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
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#111111",
          borderRadius: 38,
          color: "#FFFFFF",
          fontSize: 82,
          fontWeight: 700,
          letterSpacing: "-0.06em",
          position: "relative",
        }}
      >
        <span>TH</span>
        <div
          style={{
            position: "absolute",
            right: 22,
            top: 22,
            width: 24,
            height: 24,
            borderRadius: 999,
            backgroundColor: "#1F6B4E",
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  );
}
