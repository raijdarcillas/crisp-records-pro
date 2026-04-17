import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Sequence } from "remotion";
import { FONT } from "../fonts";
import { COLORS } from "../theme";
import { AnimatedBg } from "../components/AnimatedBg";
import { PhoneFrame } from "../components/PhoneFrame";
import { Caption } from "../components/Caption";

// 10-25s (450 frames): Add Sale + Add Expense
export const Scene3Add: React.FC = () => {
  return (
    <AbsoluteFill>
      <AnimatedBg variant="blue" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <PhoneFrame>
          <AddTransactionFlow />
        </PhoneFrame>
      </AbsoluteFill>

      {/* Top caption shifts at midpoint */}
      <Sequence from={0} durationInFrames={210}>
        <Caption text="Record sales in seconds" position="top" accent="#7DFFB6" />
      </Sequence>
      <Sequence from={220} durationInFrames={230}>
        <Caption text="Track expenses easily" position="top" accent="#FFB17D" />
      </Sequence>
    </AbsoluteFill>
  );
};

const AddTransactionFlow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // SALE phase 0-210, EXPENSE phase 220-450
  const salePhase = frame < 215;
  const phaseFrame = salePhase ? frame : frame - 220;

  // animate amount typing
  const targetSale = 1850;
  const targetExp = 480;
  const target = salePhase ? targetSale : targetExp;
  const typed = Math.round(interpolate(phaseFrame, [40, 95], [0, target], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  // category selection appears
  const catIn = spring({ frame: phaseFrame - 100, fps, config: { damping: 18 } });
  const noteIn = spring({ frame: phaseFrame - 130, fps, config: { damping: 18 } });
  const btnPress = interpolate(phaseFrame, [165, 175, 185], [1, 0.94, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const checkIn = spring({ frame: phaseFrame - 175, fps, config: { damping: 14 } });

  // Tap ripple over save button
  const ripple = interpolate(phaseFrame, [165, 195], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rippleOpacity = interpolate(ripple, [0, 1], [0.5, 0]);

  // Phase swap fade
  const swap = interpolate(frame, [210, 230], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const layerOpacity = salePhase ? 1 - Math.max(0, (frame - 200) / 15) : Math.min(1, (frame - 220) / 15);

  const accent = salePhase ? COLORS.success : COLORS.destructive;
  const tag = salePhase ? "SALE" : "EXPENSE";
  const cats = salePhase
    ? ["Product", "Service", "Online", "Other"]
    : ["Supplies", "Rent", "Utilities", "Other"];
  const selectedIdx = salePhase ? 0 : 1;
  const noteText = salePhase ? "3 boxes — repeat client" : "Monthly rent";

  return (
    <div style={{ position: "absolute", inset: 0, padding: 60, fontFamily: FONT, opacity: Math.max(layerOpacity, 0) }}>
      {/* status bar spacer */}
      <div style={{ height: 50 }} />
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 30 }}>
        <div style={{ width: 38, height: 38, borderRadius: 12, background: "linear-gradient(135deg," + COLORS.primary + "," + COLORS.primaryBright + ")" }} />
        <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.primary }}>BizFriend</div>
      </div>

      {/* Title */}
      <div style={{ fontSize: 44, fontWeight: 800, color: COLORS.foreground, letterSpacing: -1.2, lineHeight: 1.1 }}>
        New Transaction
      </div>
      <div style={{ fontSize: 18, color: COLORS.muted, marginTop: 8 }}>
        Let's record your latest movement.
      </div>

      {/* Type pill */}
      <div style={{ marginTop: 24, display: "inline-block", padding: "10px 20px", borderRadius: 999, background: salePhase ? "#E8FBF1" : "#FFEDED", color: accent, fontWeight: 800, letterSpacing: 2, fontSize: 14 }}>
        {tag}
      </div>

      {/* Amount card */}
      <div style={{ marginTop: 26, background: COLORS.card, borderRadius: 32, padding: 32, boxShadow: "0 8px 30px rgba(0,40,120,0.06)" }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: COLORS.muted, letterSpacing: 3 }}>TRANSACTION AMOUNT</div>
        <div style={{ display: "flex", alignItems: "baseline", marginTop: 18 }}>
          <span style={{ fontSize: 44, fontWeight: 700, color: COLORS.mutedSoft, marginRight: 12 }}>₱</span>
          <span style={{ fontSize: 72, fontWeight: 800, color: COLORS.foreground, letterSpacing: -2 }}>
            {typed.toLocaleString()}
          </span>
          <span style={{ fontSize: 72, fontWeight: 800, color: COLORS.foreground, opacity: phaseFrame % 30 < 15 ? 1 : 0 }}>|</span>
        </div>
        <div style={{ marginTop: 12, height: 3, background: COLORS.border, borderRadius: 2 }}>
          <div style={{ width: `${interpolate(phaseFrame, [40, 95], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`, height: "100%", background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.primaryBright})`, borderRadius: 2 }} />
        </div>
      </div>

      {/* Categories */}
      <div style={{ marginTop: 26, opacity: catIn }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: COLORS.muted, letterSpacing: 3 }}>CATEGORY</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
          {cats.map((c, i) => {
            const isSel = i === selectedIdx;
            return (
              <div
                key={c}
                style={{
                  padding: "14px 20px",
                  borderRadius: 20,
                  fontSize: 16,
                  fontWeight: 700,
                  background: isSel ? `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.primaryBright})` : COLORS.card,
                  color: isSel ? "#fff" : COLORS.muted,
                  boxShadow: isSel ? "0 8px 24px rgba(10,123,255,0.3)" : "0 2px 6px rgba(0,40,120,0.04)",
                }}
              >
                {c}
              </div>
            );
          })}
        </div>
      </div>

      {/* Notes */}
      <div style={{ marginTop: 24, opacity: noteIn }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: COLORS.muted, letterSpacing: 3 }}>DESCRIPTION & NOTES</div>
        <div style={{ marginTop: 14, background: COLORS.card, borderRadius: 24, padding: 22, fontSize: 18, color: COLORS.foreground, fontWeight: 500, minHeight: 60, boxShadow: "0 2px 8px rgba(0,40,120,0.04)" }}>
          {noteText}
        </div>
      </div>

      {/* Save button */}
      <div style={{ position: "absolute", bottom: 70, left: 60, right: 60 }}>
        <div
          style={{
            position: "relative",
            background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.primaryBright})`,
            color: "#fff",
            borderRadius: 24,
            padding: "26px 0",
            textAlign: "center",
            fontWeight: 800,
            fontSize: 20,
            transform: `scale(${btnPress})`,
            boxShadow: "0 14px 40px rgba(10,123,255,0.35)",
            overflow: "hidden",
          }}
        >
          {/* ripple */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 100,
              height: 100,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.6)",
              transform: `translate(-50%, -50%) scale(${ripple * 8})`,
              opacity: rippleOpacity,
            }}
          />
          <span style={{ position: "relative", zIndex: 2 }}>
            {checkIn > 0.5 ? "✓ Saved!" : `Save ${tag.toLowerCase()}`}
          </span>
        </div>
      </div>
    </div>
  );
};
