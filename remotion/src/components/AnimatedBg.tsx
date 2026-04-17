import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

interface Props {
  variant?: "blue" | "deep" | "soft" | "hero";
}

export const AnimatedBg: React.FC<Props> = ({ variant = "blue" }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 60) * 80;
  const drift2 = Math.cos(frame / 80) * 100;

  const palettes: Record<string, [string, string, string]> = {
    blue: ["#003E7E", "#0A7BFF", "#52A6FF"],
    deep: ["#001A3D", "#003E7E", "#0A7BFF"],
    soft: ["#E5F0FF", "#FFFFFF", "#F4F8FF"],
    hero: ["#000814", "#001A3D", "#003E7E"],
  };
  const [c1, c2, c3] = palettes[variant];

  return (
    <AbsoluteFill style={{ background: c1, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          top: -200 + drift,
          left: -200 + drift2,
          width: 1200,
          height: 1200,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${c2} 0%, transparent 70%)`,
          filter: "blur(40px)",
          opacity: 0.85,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -300 - drift,
          right: -200 - drift2,
          width: 1400,
          height: 1400,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${c3} 0%, transparent 65%)`,
          filter: "blur(60px)",
          opacity: 0.7,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "40%",
          left: "30%",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${c2} 0%, transparent 60%)`,
          filter: "blur(80px)",
          opacity: 0.4,
          transform: `translate(${drift}px, ${drift2}px)`,
        }}
      />
      {/* subtle grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
          opacity: variant === "soft" ? 0 : 0.6,
        }}
      />
    </AbsoluteFill>
  );
};
