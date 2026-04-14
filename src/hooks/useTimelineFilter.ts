import { useState, useMemo } from "react";
import {
  startOfDay, endOfDay,
  startOfWeek, endOfWeek,
  startOfMonth, endOfMonth,
  startOfQuarter, endOfQuarter,
  startOfYear, endOfYear,
  subDays, format,
} from "date-fns";
import { useTransactions, Transaction } from "./useTransactions";

export type TimelineOption = "daily" | "weekly" | "monthly" | "quarterly" | "annual" | "custom";

export interface TimelineState {
  option: TimelineOption;
  customStart: Date | undefined;
  customEnd: Date | undefined;
}

export const TIMELINE_LABELS: Record<TimelineOption, string> = {
  daily: "Today",
  weekly: "Weekly",
  monthly: "Monthly",
  quarterly: "Quarterly",
  annual: "Annual",
  custom: "Custom",
};

const getRange = (option: TimelineOption, customStart?: Date, customEnd?: Date): [Date, Date] => {
  const now = new Date();
  switch (option) {
    case "daily":
      return [startOfDay(now), endOfDay(now)];
    case "weekly":
      return [startOfWeek(now, { weekStartsOn: 1 }), endOfWeek(now, { weekStartsOn: 1 })];
    case "monthly":
      return [startOfMonth(now), endOfMonth(now)];
    case "quarterly":
      return [startOfQuarter(now), endOfQuarter(now)];
    case "annual":
      return [startOfYear(now), endOfYear(now)];
    case "custom":
      return [
        customStart ? startOfDay(customStart) : startOfDay(now),
        customEnd ? endOfDay(customEnd) : endOfDay(now),
      ];
  }
};

export const useTimelineFilter = (
  externalTimeline?: TimelineState,
  externalSetTimeline?: React.Dispatch<React.SetStateAction<TimelineState>>,
) => {
  const [internalTimeline, internalSetTimeline] = useState<TimelineState>({
    option: "daily",
    customStart: undefined,
    customEnd: undefined,
  });

  const timeline = externalTimeline ?? internalTimeline;
  const setTimeline = externalSetTimeline ?? internalSetTimeline;

  const { data: allTransactions, isLoading } = useTransactions();

  const [rangeStart, rangeEnd] = useMemo(
    () => getRange(timeline.option, timeline.customStart, timeline.customEnd),
    [timeline]
  );

  const filtered = useMemo(() => {
    return (allTransactions ?? []).filter((t) => {
      const d = new Date(t.created_at);
      return d >= rangeStart && d <= rangeEnd;
    });
  }, [allTransactions, rangeStart, rangeEnd]);

  const stats = useMemo(() => {
    const revenue = filtered.filter((t) => t.type === "sale").reduce((s, t) => s + t.amount, 0);
    const expenses = filtered.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const profit = revenue - expenses;
    const orders = filtered.filter((t) => t.type === "sale").length;
    return { revenue, expenses, profit, orders };
  }, [filtered]);

  const barData = useMemo(() => {
    return buildBarData(timeline.option, allTransactions ?? [], rangeStart, rangeEnd);
  }, [timeline.option, allTransactions, rangeStart, rangeEnd]);

  const maxBar = Math.max(...barData.map((b) => b.value), 1);

  const categoryBreakdown = useMemo(() => {
    const build = (type: string) => {
      const items = filtered.filter((t) => t.type === type);
      const total = items.reduce((s, t) => s + t.amount, 0);
      const byCategory: Record<string, number> = {};
      items.forEach((t) => { byCategory[t.source] = (byCategory[t.source] || 0) + t.amount; });
      return Object.entries(byCategory)
        .sort((a, b) => b[1] - a[1])
        .map(([name, amount]) => ({
          name,
          amount,
          percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
        }));
    };
    return { salesBreakdown: build("sale"), expenseBreakdown: build("expense") };
  }, [filtered]);

  const topSale = useMemo(() => topCategory(filtered, "sale"), [filtered]);
  const topExpense = useMemo(() => topCategory(filtered, "expense"), [filtered]);

  const rangeLabel = useMemo(() => {
    if (timeline.option === "custom" && timeline.customStart && timeline.customEnd) {
      return `${format(timeline.customStart, "MMM d")} – ${format(timeline.customEnd, "MMM d, yyyy")}`;
    }
    return TIMELINE_LABELS[timeline.option];
  }, [timeline]);

  return {
    timeline,
    setTimeline,
    filtered,
    stats,
    barData,
    maxBar,
    categoryBreakdown,
    topSale,
    topExpense,
    rangeLabel,
    isLoading,
  };
};

function topCategory(txns: Transaction[], type: string) {
  const items = txns.filter((t) => t.type === type);
  const total = items.reduce((s, t) => s + t.amount, 0);
  const byCategory: Record<string, number> = {};
  items.forEach((t) => { byCategory[t.source] = (byCategory[t.source] || 0) + t.amount; });
  const sorted = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const top = sorted[0];
  return {
    category: top?.[0] ?? "None",
    amount: top?.[1] ?? 0,
    percentage: total > 0 ? Math.round(((top?.[1] ?? 0) / total) * 100) : 0,
  };
}

interface BarItem { label: string; value: number }

function buildBarData(
  option: TimelineOption,
  transactions: Transaction[],
  rangeStart: Date,
  rangeEnd: Date
): BarItem[] {
  const now = new Date();

  if (option === "daily") {
    // Last 7 days
    return Array.from({ length: 7 }, (_, i) => {
      const day = subDays(now, 6 - i);
      const ds = startOfDay(day);
      const de = endOfDay(day);
      const value = transactions
        .filter((t) => { const d = new Date(t.created_at); return d >= ds && d <= de && t.type === "sale"; })
        .reduce((s, t) => s + t.amount, 0);
      return { label: format(day, "EEE"), value };
    });
  }

  if (option === "weekly") {
    // Each day of the current week
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(rangeStart);
      day.setDate(day.getDate() + i);
      const ds = startOfDay(day);
      const de = endOfDay(day);
      const value = transactions
        .filter((t) => { const d = new Date(t.created_at); return d >= ds && d <= de && t.type === "sale"; })
        .reduce((s, t) => s + t.amount, 0);
      return { label: format(day, "EEE"), value };
    });
  }

  if (option === "monthly") {
    // ~4 weeks of current month
    const weeks: BarItem[] = [];
    let cursor = new Date(rangeStart);
    let weekNum = 1;
    while (cursor <= rangeEnd) {
      const ws = startOfDay(cursor);
      const we = endOfDay(new Date(Math.min(cursor.getTime() + 6 * 86400000, rangeEnd.getTime())));
      const value = transactions
        .filter((t) => { const d = new Date(t.created_at); return d >= ws && d <= we && t.type === "sale"; })
        .reduce((s, t) => s + t.amount, 0);
      weeks.push({ label: `W${weekNum}`, value });
      cursor = new Date(we.getTime() + 86400000);
      weekNum++;
    }
    return weeks;
  }

  if (option === "quarterly") {
    // 3 months
    return Array.from({ length: 3 }, (_, i) => {
      const m = new Date(rangeStart);
      m.setMonth(m.getMonth() + i);
      const ms = startOfMonth(m);
      const me = endOfMonth(m);
      const value = transactions
        .filter((t) => { const d = new Date(t.created_at); return d >= ms && d <= me && t.type === "sale"; })
        .reduce((s, t) => s + t.amount, 0);
      return { label: format(m, "MMM"), value };
    });
  }

  if (option === "annual") {
    // 12 months
    return Array.from({ length: 12 }, (_, i) => {
      const m = new Date(rangeStart);
      m.setMonth(m.getMonth() + i);
      const ms = startOfMonth(m);
      const me = endOfMonth(m);
      const value = transactions
        .filter((t) => { const d = new Date(t.created_at); return d >= ms && d <= me && t.type === "sale"; })
        .reduce((s, t) => s + t.amount, 0);
      return { label: format(m, "MMM")[0], value };
    });
  }

  // custom – daily bars
  const diffDays = Math.ceil((rangeEnd.getTime() - rangeStart.getTime()) / 86400000) + 1;
  const barCount = Math.min(diffDays, 14);
  const chunkSize = Math.ceil(diffDays / barCount);
  return Array.from({ length: barCount }, (_, i) => {
    const cs = new Date(rangeStart.getTime() + i * chunkSize * 86400000);
    const ce = new Date(Math.min(cs.getTime() + (chunkSize - 1) * 86400000, rangeEnd.getTime()));
    const ds = startOfDay(cs);
    const de = endOfDay(ce);
    const value = transactions
      .filter((t) => { const d = new Date(t.created_at); return d >= ds && d <= de && t.type === "sale"; })
      .reduce((s, t) => s + t.amount, 0);
    return { label: format(cs, "d"), value };
  });
}
