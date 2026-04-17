import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Sequence } from "remotion";
import { FONT } from "../fonts";
import { COLORS } from "../theme";
import { AnimatedBg } from "../components/AnimatedBg";
import { PhoneFrame } from "../components/PhoneFrame";
import { Caption } from "../components/Caption";

// 40-50s (300 frames): Categories + ledger
export const Scene5Organize: React.FC = () => {
  return (
    <AbsoluteFill>
      <AnimatedBg variant="blue" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <PhoneFrame>
          <LedgerMock />
        </PhoneFrame>
      </AbsoluteFill>

      <Sequence from={0} durationInFrames={140}>
        <Caption text="Stay organized" position="top" accent="#7DBFFF" />
      </Sequence>
      <Sequence from={150} durationInFrames={160}>
        <Caption text="All in one place" position="top" accent="#7DFFB6" />
      </Sequence>
    </AbsoluteFill>
  );
};

const txns = [
  { tag: "Product", note: "3 boxes — repeat client", amt: 1850, type: "sale", time: "2:14 PM", color: "#0A7BFF" },
  { tag: "Supplies", note: "Packaging material", amt: -480, type: "exp", time: "1:02 PM", color: "#E84B4B" },
  { tag: "Service", note: "Custom order", amt: 2200, type: "sale", time: "11:30 AM", color: "#0A7BFF" },
  { tag: "Utilities", note: "Internet bill", amt: -1200, type: "exp", time: "9:15 AM", color: "#E84B4B" },
  { tag: "Online", note: "Marketplace order", amt: 950, type: "sale", time: "Yesterday", color: "#0A7BFF" },
];

const LedgerMock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame, fps, config: { damping: 18 } });

  return (
    <div style={{ position: "absolute", inset: 0, padding: 60, fontFamily: FONT, opacity: headerIn }}>
      <div style={{ height: 50 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <div style={{ width: 38, height: 38, borderRadius: 12, background: `linear-gradient(135deg,${COLORS.primary},${COLORS.primaryBright})` }} />
        <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.primary }}>BizFriend</div>
      </div>

      <div style={{ fontSize: 14, color: COLORS.muted, fontWeight: 600 }}>Maria's Sari-Sari Store</div>
      <div style={{ fontSize: 36, fontWeight: 800, color: COLORS.foreground, letterSpacing: -1, marginTop: 4 }}>
        Today's Ledger
      </div>

      {/* Category chips */}
      <div style={{ display: "flex", gap: 10, marginTop: 22, flexWrap: "wrap" }}>
        {["All", "Sales", "Expenses", "Product", "Supplies"].map((c, i) => {
          const isSel = i === 0;
          const chipIn = spring({ frame: frame - 20 - i * 6, fps, config: { damping: 18 } });
          return (
            <div
              key={c}
              style={{
                padding: "10px 18px",
                borderRadius: 999,
                fontSize: 14,
                fontWeight: 700,
                background: isSel ? `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.primaryBright})` : COLORS.card,
                color: isSel ? "#fff" : COLORS.muted,
                boxShadow: isSel ? "0 6px 18px rgba(10,123,255,0.3)" : "0 2px 6px rgba(0,40,120,0.04)",
                opacity: chipIn,
                transform: `translateY(${interpolate(chipIn, [0, 1], [12, 0])}px)`,
              }}
            >
              {c}
            </div>
          );
        })}
      </div>

      {/* Date label */}
      <div style={{ marginTop: 26, fontSize: 11, fontWeight: 800, color: COLORS.primary, letterSpacing: 3 }}>
        TODAY • APR 17
      </div>

      {/* Transactions */}
      <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
        {txns.map((t, i) => {
          const itemIn = spring({ frame: frame - 35 - i * 12, fps, config: { damping: 18, stiffness: 110 } });
          const op = interpolate(itemIn, [0, 1], [0, 1]);
          const tx = interpolate(itemIn, [0, 1], [80, 0]);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                background: COLORS.card,
                borderRadius: 24,
                padding: "16px 18px",
                opacity: op,
                transform: `translateX(${tx}px)`,
                boxShadow: "0 4px 14px rgba(0,40,120,0.05)",
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  background: t.type === "sale" ? "#E5F0FF" : "#FFE9E9",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                  fontWeight: 800,
                  color: t.color,
                }}
              >
                {t.tag[0]}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.foreground }}>{t.tag}</div>
                <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 2 }}>{t.note}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: t.amt > 0 ? COLORS.success : COLORS.destructive }}>
                  {t.amt > 0 ? "+" : "-"}₱{Math.abs(t.amt).toLocaleString()}
                </div>
                <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>{t.time}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
