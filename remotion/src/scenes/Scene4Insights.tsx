import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Sequence } from "remotion";
import { FONT } from "../fonts";
import { COLORS } from "../theme";
import { AnimatedBg } from "../components/AnimatedBg";
import { PhoneFrame } from "../components/PhoneFrame";
import { Caption } from "../components/Caption";

// 25-40s (450 frames): Insights screen
export const Scene4Insights: React.FC = () => {
  return (
    <AbsoluteFill>
      <AnimatedBg variant="deep" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <PhoneFrame>
          <InsightsMock />
        </PhoneFrame>
      </AbsoluteFill>

      <Sequence from={0} durationInFrames={210}>
        <Caption text="See your real profit" position="top" accent="#7DFFB6" />
      </Sequence>
      <Sequence from={220} durationInFrames={230}>
        <Caption text="Your business at a glance" position="top" accent="#7DBFFF" />
      </Sequence>
    </AbsoluteFill>
  );
};

const InsightsMock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame, fps, config: { damping: 18 } });
  const profitCount = Math.round(interpolate(frame, [20, 80], [0, 12480], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  // Timeline pills cycle: Daily, Weekly, Monthly
  const tlOptions = ["Daily", "Weekly", "Monthly"];
  let activeTl = 0;
  if (frame > 130) activeTl = 1;
  if (frame > 230) activeTl = 2;

  // Bar chart morph based on timeline
  const barsByTl: number[][] = [
    [0.4, 0.6, 0.5, 0.8, 0.7, 0.9, 1.0],
    [0.5, 0.7, 0.6, 0.85, 0.95, 0.8, 1.0],
    [0.3, 0.5, 0.7, 0.85, 0.6, 0.9, 1.0],
  ];
  const bars = barsByTl[activeTl];

  const chartIn = spring({ frame: frame - 60, fps, config: { damping: 20 } });

  // Profit value changes with timeline
  const profits = [12480, 84200, 312500];
  const targetProfit = profits[activeTl];
  const transitionFrames = activeTl === 0 ? 80 : activeTl === 1 ? 160 : 260;
  const morphedProfit = Math.round(interpolate(frame, [transitionFrames - 10, transitionFrames + 25], [profits[Math.max(0, activeTl - 1)], targetProfit], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const finalProfit = activeTl === 0 ? profitCount : morphedProfit;

  return (
    <div style={{ position: "absolute", inset: 0, padding: 60, fontFamily: FONT, opacity: headerIn }}>
      <div style={{ height: 50 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <div style={{ width: 38, height: 38, borderRadius: 12, background: `linear-gradient(135deg,${COLORS.primary},${COLORS.primaryBright})` }} />
        <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.primary }}>BizFriend</div>
      </div>

      <div style={{ fontSize: 40, fontWeight: 800, color: COLORS.foreground, letterSpacing: -1.2, lineHeight: 1.1 }}>
        Value & <span style={{ color: COLORS.primary, fontStyle: "italic" }}>Insights</span>
      </div>

      {/* Timeline pills */}
      <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
        {tlOptions.map((opt, i) => (
          <div
            key={opt}
            style={{
              padding: "12px 22px",
              borderRadius: 999,
              fontSize: 15,
              fontWeight: 700,
              background: i === activeTl ? `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.primaryBright})` : COLORS.card,
              color: i === activeTl ? "#fff" : COLORS.muted,
              boxShadow: i === activeTl ? "0 6px 18px rgba(10,123,255,0.3)" : "none",
              transform: i === activeTl ? "scale(1.05)" : "scale(1)",
            }}
          >
            {opt}
          </div>
        ))}
      </div>

      {/* Profit Card */}
      <div style={{ marginTop: 24, background: COLORS.secondary || "#EEF2F8", borderRadius: 32, padding: 30 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: COLORS.primary, letterSpacing: 3 }}>
          {tlOptions[activeTl].toUpperCase()} PROFIT
        </div>
        <div style={{ fontSize: 64, fontWeight: 800, color: COLORS.foreground, letterSpacing: -2, marginTop: 10 }}>
          ₱{finalProfit.toLocaleString()}
        </div>
        <div style={{ display: "flex", gap: 24, marginTop: 14 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.muted, letterSpacing: 2 }}>REVENUE</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.success, marginTop: 4 }}>
              +₱{(finalProfit * 1.45).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.muted, letterSpacing: 2 }}>EXPENSES</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.destructive, marginTop: 4 }}>
              -₱{(finalProfit * 0.45).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
          </div>
        </div>

        {/* Bars */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 120, marginTop: 26 }}>
          {bars.map((v, i) => {
            const h = v * 120 * chartIn;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: h,
                  borderRadius: 10,
                  background: `linear-gradient(180deg, ${COLORS.primaryBright}, ${COLORS.primary})`,
                  transition: "none",
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Top Sale / Top Expense */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 18 }}>
        <div style={{ background: COLORS.card, borderRadius: 28, padding: 22, boxShadow: "0 4px 14px rgba(0,40,120,0.06)" }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.success, letterSpacing: 2 }}>TOP SALE</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.foreground, marginTop: 10 }}>Product Sales</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.foreground, marginTop: 6 }}>₱{(finalProfit * 0.8).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
          <div style={{ marginTop: 10, height: 5, background: COLORS.border, borderRadius: 3 }}>
            <div style={{ width: "72%", height: "100%", background: COLORS.success, borderRadius: 3 }} />
          </div>
        </div>
        <div style={{ background: COLORS.card, borderRadius: 28, padding: 22, boxShadow: "0 4px 14px rgba(0,40,120,0.06)" }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.destructive, letterSpacing: 2 }}>TOP EXPENSE</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.foreground, marginTop: 10 }}>Rent</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.foreground, marginTop: 6 }}>₱{(finalProfit * 0.25).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
          <div style={{ marginTop: 10, height: 5, background: COLORS.border, borderRadius: 3 }}>
            <div style={{ width: "55%", height: "100%", background: COLORS.destructive, borderRadius: 3 }} />
          </div>
        </div>
      </div>
    </div>
  );
};
