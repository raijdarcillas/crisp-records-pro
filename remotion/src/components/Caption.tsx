import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../theme";
import { FONT } from "../fonts";

interface Props {
  text: string;
  subtext?: string;
  position?: "top" | "bottom";
  accent?: string;
}

export const Caption: React.FC<Props> = ({
  text,
  subtext,
  position = "top",
  accent = COLORS.primaryBright,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const opacity = interpolate(enter, [0, 1], [0, 1]);
  const y = interpolate(enter, [0, 1], [position === "top" ? -40 : 40, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        [position]: position === "top" ? 140 : 200,
        textAlign: "center",
        opacity,
        transform: `translateY(${y}px)`,
        fontFamily: FONT,
        zIndex: 50,
        padding: "0 60px",
      }}
    >
      <div
        style={{
          display: "inline-block",
          fontSize: 14,
          fontWeight: 700,
          letterSpacing: 4,
          textTransform: "uppercase",
          color: accent,
          marginBottom: 16,
          padding: "8px 18px",
          background: "rgba(255,255,255,0.92)",
          borderRadius: 999,
          backdropFilter: "blur(4px)",
        }}
      >
        BizFriend
      </div>
      <div
        style={{
          fontSize: 64,
          fontWeight: 800,
          color: "#fff",
          lineHeight: 1.05,
          letterSpacing: -1.5,
          textShadow: "0 6px 24px rgba(0,0,0,0.35)",
        }}
      >
        {text}
      </div>
      {subtext && (
        <div
          style={{
            marginTop: 18,
            fontSize: 26,
            fontWeight: 500,
            color: "rgba(255,255,255,0.85)",
            letterSpacing: -0.3,
            textShadow: "0 4px 18px rgba(0,0,0,0.3)",
          }}
        >
          {subtext}
        </div>
      )}
    </div>
  );
};
