import React from "react";
import { COLORS } from "../theme";

interface Props {
  children: React.ReactNode;
  style?: React.CSSProperties;
}

// Stylised phone bezel that contains an app screen
export const PhoneFrame: React.FC<Props> = ({ children, style }) => {
  return (
    <div
      style={{
        width: 620,
        height: 1280,
        borderRadius: 70,
        background: "linear-gradient(160deg,#1B1F2A 0%,#0A0D14 100%)",
        padding: 14,
        boxShadow:
          "0 60px 120px -30px rgba(0,40,120,0.45), 0 30px 60px -20px rgba(0,0,0,0.35)",
        position: "relative",
        ...style,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 58,
          overflow: "hidden",
          background: COLORS.bg,
          position: "relative",
        }}
      >
        {/* notch */}
        <div
          style={{
            position: "absolute",
            top: 16,
            left: "50%",
            transform: "translateX(-50%)",
            width: 130,
            height: 30,
            borderRadius: 20,
            background: "#0A0D14",
            zIndex: 30,
          }}
        />
        {children}
      </div>
    </div>
  );
};
