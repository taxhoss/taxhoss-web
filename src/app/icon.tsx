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
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FFFFFF",
          border: "2.5px solid #141413",
          borderRadius: 11,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.24em",
            paddingLeft: "0.24em",
            lineHeight: 1,
            color: "#141413",
          }}
        >
          TAX
        </div>
        <div
          style={{
            width: 28,
            height: 1.5,
            backgroundColor: "#E5E4DF",
            marginTop: 3,
            marginBottom: 3,
          }}
        />
        <div
          style={{
            display: "flex",
            fontSize: 9.5,
            fontWeight: 700,
            letterSpacing: "0.1em",
            paddingLeft: "0.1em",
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
