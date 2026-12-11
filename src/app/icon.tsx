import { ImageResponse } from "next/og";

export const size = {
  width: 48,
  height: 48,
};
export const contentType = "image/png";

export default function Icon() {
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
          borderRadius: 11,
          color: "#FFFFFF",
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: "-0.06em",
          position: "relative",
        }}
      >
        <span>TH</span>
        <div
          style={{
            position: "absolute",
            right: 6,
            top: 6,
            width: 7,
            height: 7,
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
