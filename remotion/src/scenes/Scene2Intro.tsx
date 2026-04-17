import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile } from "remotion";
import { FONT } from "../fonts";
import { COLORS } from "../theme";
import { AnimatedBg } from "../components/AnimatedBg";

// 5–10s: Logo + product shot intro
export const Scene2Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoY = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const logoTranslate = interpolate(logoY, [0, 1], [50, 0]);

  const titleIn = spring({ frame: frame - 12, fps, config: { damping: 18 } });
  const subIn = spring({ frame: frame - 28, fps, config: { damping: 18 } });

  const phoneIn = spring({ frame: frame - 60, fps, config: { damping: 16, stiffness: 90 } });
  const phoneTranslate = interpolate(phoneIn, [0, 1], [400, 0]);
  const phoneOpacity = interpolate(phoneIn, [0, 1], [0, 1]);

  return (
    <AbsoluteFill>
      <AnimatedBg variant="blue" />

      {/* Logo + wordmark */}
      <div
        style={{
          position: "absolute",
          top: 220,
          left: 0,
          right: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 30,
          opacity: logoY,
          transform: `translateY(${logoTranslate}px)`,
        }}
      >
        <Img src={staticFile("images/logo.png")} style={{ width: 130, height: 130, borderRadius: 32, boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }} />
        <div style={{ fontFamily: FONT, fontSize: 80, fontWeight: 800, color: "#fff", letterSpacing: -2 }}>BizFriend</div>
      </div>

      {/* Tagline */}
      <div
        style={{
          position: "absolute",
          top: 420,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT,
          opacity: titleIn,
          padding: "0 80px",
        }}
      >
        <div style={{ fontSize: 56, fontWeight: 700, color: "#fff", lineHeight: 1.15, letterSpacing: -1.5, textShadow: "0 6px 24px rgba(0,0,0,0.4)" }}>
          Meet BizFriend
        </div>
        <div style={{ fontSize: 32, fontWeight: 500, marginTop: 14, opacity: subIn, color: "rgba(255,255,255,0.85)" }}>
          your business companion
        </div>
      </div>

      {/* Floating mini-mock */}
      <div
        style={{
          position: "absolute",
          bottom: -120,
          left: "50%",
          transform: `translateX(-50%) translateY(${phoneTranslate}px)`,
          opacity: phoneOpacity,
          width: 540,
          height: 720,
          background: COLORS.bg,
          borderRadius: 50,
          padding: 30,
          boxShadow: "0 -30px 80px rgba(0,0,0,0.4)",
          border: "12px solid #14181F",
        }}
      >
        <div style={{ fontFamily: FONT, fontSize: 14, color: COLORS.muted, letterSpacing: 3, fontWeight: 700 }}>NET PROFIT • TODAY</div>
        <div style={{ fontFamily: FONT, fontSize: 80, fontWeight: 800, color: COLORS.foreground, letterSpacing: -2, marginTop: 8 }}>
          ₱12,480
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 24 }}>
          <div style={{ flex: 1, background: COLORS.primarySoft, borderRadius: 20, padding: 20 }}>
            <div style={{ fontFamily: FONT, fontSize: 12, color: COLORS.muted, fontWeight: 700, letterSpacing: 2 }}>SALES</div>
            <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 800, color: COLORS.success, marginTop: 6 }}>+₱18,200</div>
          </div>
          <div style={{ flex: 1, background: "#FFEDED", borderRadius: 20, padding: 20 }}>
            <div style={{ fontFamily: FONT, fontSize: 12, color: COLORS.muted, fontWeight: 700, letterSpacing: 2 }}>EXPENSES</div>
            <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 800, color: COLORS.destructive, marginTop: 6 }}>-₱5,720</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
