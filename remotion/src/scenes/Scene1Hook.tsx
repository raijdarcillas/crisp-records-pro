import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile } from "remotion";
import { COLORS } from "../theme";
import { FONT } from "../fonts";
import { AnimatedBg } from "../components/AnimatedBg";

// 0–5s: Hook — messy chaos transitions to clean BizFriend
export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase 1 (0-60): chaos. Phase 2 (60-150): clean
  const transition = interpolate(frame, [55, 80], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chaosOpacity = 1 - transition;
  const cleanOpacity = transition;

  const textIn = spring({ frame: frame - 8, fps, config: { damping: 18 } });
  const textOpacity = interpolate(textIn, [0, 1], [0, 1]);
  const textY = interpolate(textIn, [0, 1], [30, 0]);

  // chaotic floating receipts
  const receipts = Array.from({ length: 14 }).map((_, i) => {
    const seed = i * 137.5;
    const baseX = (seed % 900) + 80;
    const baseY = ((seed * 1.7) % 1500) + 200;
    const rot = Math.sin(seed) * 30;
    const float = Math.sin(frame / 12 + i) * 12;
    const fall = interpolate(transition, [0, 1], [0, 1200]);
    const fade = interpolate(transition, [0, 1], [1, 0]);
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: baseX,
          top: baseY + float + fall,
          width: 130 + (i % 3) * 30,
          height: 170 + (i % 4) * 20,
          background: "#fff",
          borderRadius: 8,
          transform: `rotate(${rot + transition * 90}deg)`,
          opacity: fade,
          boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
          padding: 10,
        }}
      >
        <div style={{ height: 8, background: "#E0E0E0", borderRadius: 2, marginBottom: 6 }} />
        <div style={{ height: 6, background: "#E8E8E8", borderRadius: 2, marginBottom: 4, width: "70%" }} />
        <div style={{ height: 6, background: "#E8E8E8", borderRadius: 2, marginBottom: 4 }} />
        <div style={{ height: 6, background: "#E8E8E8", borderRadius: 2, marginBottom: 4, width: "85%" }} />
        <div style={{ height: 6, background: "#E8E8E8", borderRadius: 2, marginBottom: 4, width: "60%" }} />
        <div style={{ height: 6, background: "#E8E8E8", borderRadius: 2, marginBottom: 4 }} />
        <div style={{ marginTop: 10, height: 12, background: COLORS.foreground, borderRadius: 2, width: "50%" }} />
      </div>
    );
  });

  // calculator
  const calcFall = interpolate(transition, [0, 1], [0, 1500]);
  const calcRot = interpolate(transition, [0, 1], [-8, 60]);

  const logoScale = spring({ frame: frame - 70, fps, config: { damping: 12, stiffness: 120 } });

  return (
    <AbsoluteFill>
      {/* Chaos layer */}
      <AbsoluteFill style={{ background: "#1A1A22", opacity: chaosOpacity }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 40%, #2A2A35 0%, #0F0F15 80%)" }} />
        {receipts}
        <div
          style={{
            position: "absolute",
            left: 380,
            top: 900 + calcFall,
            width: 320,
            height: 420,
            background: "linear-gradient(180deg,#3A3F4A,#1F2128)",
            borderRadius: 24,
            transform: `rotate(${calcRot}deg)`,
            boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
            padding: 24,
          }}
        >
          <div style={{ background: "#0A0D14", height: 80, borderRadius: 12, marginBottom: 20, padding: 12, color: "#5BFF8A", fontFamily: "monospace", fontSize: 36, textAlign: "right", fontWeight: 700 }}>
            ?
          </div>
          {Array.from({ length: 4 }).map((_, r) => (
            <div key={r} style={{ display: "flex", gap: 10, marginBottom: 10 }}>
              {Array.from({ length: 4 }).map((_, c) => (
                <div key={c} style={{ flex: 1, height: 50, background: "#4A4F5A", borderRadius: 8 }} />
              ))}
            </div>
          ))}
        </div>
      </AbsoluteFill>

      {/* Clean BizFriend layer */}
      <AbsoluteFill style={{ opacity: cleanOpacity }}>
        <AnimatedBg variant="hero" />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <div style={{ transform: `scale(${0.3 + logoScale * 0.7})`, opacity: logoScale }}>
            <Img src={staticFile("images/logo.png")} style={{ width: 240, height: 240, borderRadius: 56, boxShadow: "0 30px 80px rgba(10,123,255,0.5)" }} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Caption */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 240,
          textAlign: "center",
          fontFamily: FONT,
          opacity: textOpacity * Math.max(0, 1 - Math.max(0, (frame - 130) / 20)),
          transform: `translateY(${textY}px)`,
          padding: "0 80px",
          zIndex: 50,
        }}
      >
        <div style={{ fontSize: 70, fontWeight: 800, color: "#fff", lineHeight: 1.1, letterSpacing: -2, textShadow: "0 8px 30px rgba(0,0,0,0.5)" }}>
          Tracking your<br />business finances<br />
          <span style={{ color: "#FF7676" }}>shouldn't be hard.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
