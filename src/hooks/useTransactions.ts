import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { startOfWeek, endOfWeek, startOfDay, endOfDay, format, subWeeks, isToday, isYesterday } from "date-fns";

export interface Transaction {
  id: string;
  type: string;
  amount: number;
  source: string;
  payment_method: string;
  notes: string | null;
  created_at: string;
  user_id: string | null;
}

export const useTransactions = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["transactions", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Transaction[];
    },
    enabled: !!user,
  });
};

export const useWeeklyStats = () => {
  const { data: transactions } = useTransactions();
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
  const prevWeekStart = startOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
  const prevWeekEnd = endOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });

  const thisWeek = (transactions ?? []).filter((t) => {
    const d = new Date(t.created_at);
    return d >= weekStart && d <= weekEnd;
  });

  const prevWeek = (transactions ?? []).filter((t) => {
    const d = new Date(t.created_at);
    return d >= prevWeekStart && d <= prevWeekEnd;
  });

  const revenue = thisWeek.filter((t) => t.type === "sale").reduce((s, t) => s + t.amount, 0);
  const expenses = thisWeek.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const profit = revenue - expenses;
  const prevRevenue = prevWeek.filter((t) => t.type === "sale").reduce((s, t) => s + t.amount, 0);
  const prevExpenses = prevWeek.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const prevProfit = prevRevenue - prevExpenses;
  const orders = thisWeek.filter((t) => t.type === "sale").length;
  const prevOrders = prevWeek.filter((t) => t.type === "sale").length;

  const revGrowth = prevRevenue > 0 ? Math.round(((revenue - prevRevenue) / prevRevenue) * 100) : 0;
  const ordGrowth = prevOrders > 0 ? Math.round(((orders - prevOrders) / prevOrders) * 100) : 0;
  const profitGrowth = prevProfit !== 0 ? Math.round(((profit - prevProfit) / Math.abs(prevProfit)) * 100) : 0;

  return { revenue, expenses, profit, orders, revGrowth, ordGrowth, profitGrowth, thisWeek };
};

export const useDailyEarnings = () => {
  const { data: transactions } = useTransactions();
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  const todayTxns = (transactions ?? []).filter((t) => {
    const d = new Date(t.created_at);
    return d >= todayStart && d <= todayEnd;
  });

  const todayRevenue = todayTxns.filter((t) => t.type === "sale").reduce((s, t) => s + t.amount, 0);
  const todayExpenses = todayTxns.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const todayProfit = todayRevenue - todayExpenses;

  // Weekly bar data (last 7 days)
  const barData = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now);
    day.setDate(day.getDate() - (6 - i));
    const dayStart = startOfDay(day);
    const dayEnd = endOfDay(day);
    return (transactions ?? [])
      .filter((t) => {
        const d = new Date(t.created_at);
        return d >= dayStart && d <= dayEnd && t.type === "sale";
      })
      .reduce((s, t) => s + t.amount, 0);
  });

  const maxBar = Math.max(...barData, 1);

  return { todayProfit, todayRevenue, todayExpenses, barData, maxBar };
};

export const useTopExpense = () => {
  const { data: transactions } = useTransactions();
  return useTopCategory(transactions, "expense");
};

export const useTopSale = () => {
  const { data: transactions } = useTransactions();
  return useTopCategory(transactions, "sale");
};

const useTopCategory = (transactions: Transaction[] | undefined, type: string) => {
  const filtered = (transactions ?? []).filter((t) => t.type === type);
  const total = filtered.reduce((s, t) => s + t.amount, 0);

  const byCategory: Record<string, number> = {};
  filtered.forEach((t) => { byCategory[t.source] = (byCategory[t.source] || 0) + t.amount; });

  const sorted = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const top = sorted[0];

  return {
    category: top?.[0] ?? "None",
    amount: top?.[1] ?? 0,
    percentage: total > 0 ? Math.round(((top?.[1] ?? 0) / total) * 100) : 0,
  };
};

export const useCategoryBreakdown = () => {
  const { data: transactions } = useTransactions();

  const buildBreakdown = (type: string) => {
    const filtered = (transactions ?? []).filter((t) => t.type === type);
    const total = filtered.reduce((s, t) => s + t.amount, 0);
    const byCategory: Record<string, number> = {};
    filtered.forEach((t) => { byCategory[t.source] = (byCategory[t.source] || 0) + t.amount; });
    return Object.entries(byCategory)
      .sort((a, b) => b[1] - a[1])
      .map(([name, amount]) => ({
        name,
        amount,
        percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
      }));
  };

  return {
    salesBreakdown: buildBreakdown("sale"),
    expenseBreakdown: buildBreakdown("expense"),
  };
};

export const useRecentTransactions = () => {
  const { data: transactions } = useTransactions();

  const grouped: Record<string, Transaction[]> = {};
  (transactions ?? []).slice(0, 20).forEach((t) => {
    const d = new Date(t.created_at);
    let label: string;
    if (isToday(d)) label = "Today";
    else if (isYesterday(d)) label = "Yesterday";
    else label = format(d, "EEEE");
    const dateStr = format(d, "MMM d");
    const key = `${label}|${dateStr}`;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(t);
  });

  return Object.entries(grouped).map(([key, txns]) => {
    const [label, date] = key.split("|");
    return { label, date, transactions: txns };
  });
};
