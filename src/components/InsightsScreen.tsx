import { Zap } from "lucide-react";
import { useDailyEarnings, useTopExpense, useRecentTransactions } from "@/hooks/useTransactions";
import { useAuth } from "@/contexts/AuthContext";
import { formatCurrency } from "@/lib/currency";
import { getIconComponent, DEFAULT_SALES_CATEGORIES, DEFAULT_EXPENSE_CATEGORIES } from "@/lib/categories";
import { format } from "date-fns";

const InsightsScreen = () => {
  const { profile } = useAuth();
  const cc = profile?.currency ?? "PHP";
  const { todayProfit, todayRevenue, todayExpenses, barData, maxBar } = useDailyEarnings();
  const topExpense = useTopExpense();
  const recentGroups = useRecentTransactions();

  const allCats = [
    ...(profile?.sales_categories ?? DEFAULT_SALES_CATEGORIES),
    ...(profile?.expense_categories ?? DEFAULT_EXPENSE_CATEGORIES),
  ];
  const catIconMap: Record<string, string> = {};
  allCats.forEach((c) => { catIconMap[c.name] = c.icon; });

  const TopExpenseIcon = getIconComponent(catIconMap[topExpense.category] ?? "tag");

  return (
    <div className="px-5 pb-28">
      {/* Header */}
      <div className="py-6">
        <h1 className="text-3xl font-extrabold text-foreground">
          Value & <span className="italic text-primary">Insights</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Your digital companion's view of your business health and trajectory.
        </p>
      </div>

      {/* Daily Profit Card */}
      <div className="rounded-3xl bg-secondary p-6">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Daily Profit</p>
        </div>
        <p className={`mt-3 text-4xl font-extrabold ${todayProfit >= 0 ? "text-foreground" : "text-destructive"}`}>
          {formatCurrency(todayProfit, cc)}
        </p>
        <div className="mt-3 flex gap-4">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Revenue</p>
            <p className="text-sm font-bold text-success">{formatCurrency(todayRevenue, cc, { showSign: true })}</p>
          </div>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Expenses</p>
            <p className="text-sm font-bold text-destructive">{formatCurrency(-todayExpenses, cc)}</p>
          </div>
        </div>
        {/* Mini bar chart - last 7 days */}
        <div className="mt-5 flex items-end gap-2 h-20">
          {barData.map((val, i) => (
            <div
              key={i}
              className={`flex-1 rounded-lg transition-all ${
                i >= 5 ? "bg-gradient-to-t from-primary to-primary-container" : "bg-muted"
              }`}
              style={{ height: `${maxBar > 0 ? Math.max((val / maxBar) * 100, 4) : 4}%` }}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between">
          {barData.map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return (
              <span key={i} className="flex-1 text-center text-[9px] text-muted-foreground">
                {format(d, "EEE")}
              </span>
            );
          })}
        </div>
      </div>

      {/* Top Expense */}
      <div className="mt-4 rounded-3xl bg-card p-5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Top Expense</p>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary">
            <TopExpenseIcon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">{topExpense.category}</p>
          </div>
        </div>
        <p className="mt-3 text-2xl font-extrabold text-foreground">
          {formatCurrency(topExpense.amount, cc)}
        </p>
        {topExpense.percentage > 0 && (
          <div className="mt-2 flex items-center gap-2">
            <div className="h-2 flex-1 rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-primary-container"
                style={{ width: `${topExpense.percentage}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-muted-foreground">{topExpense.percentage}% of total</span>
          </div>
        )}
      </div>

      {/* Weekly Pulse */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Weekly Pulse</h2>
        </div>

        {recentGroups.length === 0 ? (
          <div className="mt-5 rounded-3xl bg-card p-6 text-center">
            <Zap className="mx-auto h-8 w-8 text-muted-foreground/40" />
            <p className="mt-2 text-sm font-bold text-foreground">No transactions yet</p>
            <p className="text-xs text-muted-foreground">Start recording sales and expenses to see your pulse.</p>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {recentGroups.map(({ label, date, transactions }) => (
              <div key={`${label}-${date}`}>
                <p className={`text-xs font-bold uppercase tracking-widest ${label === "Today" ? "text-primary" : "text-muted-foreground"}`}>
                  {label}
                </p>
                <p className="text-[10px] text-muted-foreground">{date}</p>
                <div className="mt-2 space-y-2">
                  {transactions.map((t) => {
                    const catIcon = catIconMap[t.source] ?? "tag";
                    const CatIcon = getIconComponent(catIcon);
                    return (
                      <div
                        key={t.id}
                        className={`flex items-center gap-3 rounded-3xl bg-card p-4 ${label === "Today" ? "border-l-4 border-primary" : ""}`}
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary">
                          <CatIcon className={`h-5 w-5 ${t.type === "sale" ? "text-primary" : "text-destructive"}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-foreground truncate">{t.source}</p>
                          <p className="text-xs text-muted-foreground truncate">{t.notes || t.payment_method}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className={`text-sm font-bold ${t.type === "sale" ? "text-success" : "text-destructive"}`}>
                            {formatCurrency(t.type === "sale" ? t.amount : -t.amount, cc, { showSign: true })}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {format(new Date(t.created_at), "h:mm a")}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InsightsScreen;
