import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile } from "remotion";
import { FONT } from "../fonts";
import { AnimatedBg } from "../components/AnimatedBg";

// 50-60s: Closing
export const Scene6Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoIn = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const titleIn = spring({ frame: frame - 22, fps, config: { damping: 18 } });
  const wordIn = spring({ frame: frame - 35, fps, config: { damping: 18 } });
  const tagIn = spring({ frame: frame - 80, fps, config: { damping: 18 } });
  const ctaIn = spring({ frame: frame - 130, fps, config: { damping: 18 } });

  // Three words stagger: Simple. Clear. BizFriend.
  const words = ["Simple.", "Clear.", "BizFriend."];

  return (
    <AbsoluteFill>
      <AnimatedBg variant="hero" />

      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        {/* Logo */}
        <div
          style={{
            transform: `scale(${0.4 + logoIn * 0.6})`,
            opacity: logoIn,
            marginBottom: 50,
          }}
        >
          <Img
            src={staticFile("images/logo.png")}
            style={{
              width: 200,
              height: 200,
              borderRadius: 48,
              boxShadow: "0 30px 80px rgba(10,123,255,0.55)",
            }}
          />
        </div>

        {/* Wordmark */}
        <div
          style={{
            fontFamily: FONT,
            fontSize: 56,
            fontWeight: 800,
            color: "#fff",
            letterSpacing: -1.5,
            opacity: titleIn,
            transform: `translateY(${interpolate(titleIn, [0, 1], [20, 0])}px)`,
          }}
        >
          BizFriend
        </div>

        {/* Stagger words */}
        <div style={{ display: "flex", gap: 18, marginTop: 60, fontFamily: FONT }}>
          {words.map((w, i) => {
            const s = spring({ frame: frame - 60 - i * 12, fps, config: { damping: 16, stiffness: 130 } });
            return (
              <div
                key={i}
                style={{
                  fontSize: 56,
                  fontWeight: 800,
                  letterSpacing: -1.5,
                  color: i === 2 ? "#7DBFFF" : "#fff",
                  opacity: s,
                  transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px) scale(${0.9 + s * 0.1})`,
                  textShadow: "0 6px 24px rgba(0,0,0,0.4)",
                }}
              >
                {w}
              </div>
            );
          })}
        </div>

        {/* Tagline */}
        <div
          style={{
            marginTop: 50,
            fontFamily: FONT,
            fontSize: 30,
            fontWeight: 500,
            color: "rgba(255,255,255,0.85)",
            letterSpacing: -0.3,
            opacity: tagIn,
            textAlign: "center",
            padding: "0 80px",
            lineHeight: 1.3,
          }}
        >
          Start managing your business<br />better today.
        </div>

        {/* CTA pill */}
        <div
          style={{
            marginTop: 60,
            padding: "22px 50px",
            background: "rgba(255,255,255,0.95)",
            color: "#003E7E",
            borderRadius: 999,
            fontSize: 24,
            fontWeight: 800,
            fontFamily: FONT,
            letterSpacing: -0.3,
            opacity: ctaIn,
            transform: `scale(${0.9 + ctaIn * 0.1})`,
            boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
          }}
        >
          Get BizFriend →
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
