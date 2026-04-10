import { Zap } from "lucide-react";
import { useDailyEarnings, useTopExpense, useTopSale, useRecentTransactions, useCategoryBreakdown } from "@/hooks/useTransactions";
import { useAuth } from "@/contexts/AuthContext";
import { formatCurrency } from "@/lib/currency";
import { getIconComponent, DEFAULT_SALES_CATEGORIES, DEFAULT_EXPENSE_CATEGORIES } from "@/lib/categories";
import { format } from "date-fns";

const BREAKDOWN_COLORS = [
  "bg-primary",
  "bg-primary-container",
  "bg-accent-foreground",
  "bg-muted-foreground",
  "bg-border",
];

const BREAKDOWN_TEXT_COLORS = [
  "text-primary",
  "text-primary-container",
  "text-accent-foreground",
  "text-muted-foreground",
  "text-border",
];

const InsightsScreen = () => {
  const { profile } = useAuth();
  const cc = profile?.currency ?? "PHP";
  const { todayProfit, todayRevenue, todayExpenses, barData, maxBar } = useDailyEarnings();
  const topExpense = useTopExpense();
  const topSale = useTopSale();
  const { salesBreakdown, expenseBreakdown } = useCategoryBreakdown();
  const recentGroups = useRecentTransactions();

  const allCats = [
    ...(profile?.sales_categories ?? DEFAULT_SALES_CATEGORIES),
    ...(profile?.expense_categories ?? DEFAULT_EXPENSE_CATEGORIES),
  ];
  const catIconMap: Record<string, string> = {};
  allCats.forEach((c) => { catIconMap[c.name] = c.icon; });

  const TopExpenseIcon = getIconComponent(catIconMap[topExpense.category] ?? "tag");
  const TopSaleIcon = getIconComponent(catIconMap[topSale.category] ?? "tag");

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
        {/* Mini bar chart */}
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

      {/* Top Sale & Top Expense side by side */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-3xl bg-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-success">Top Sale</p>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary">
              <TopSaleIcon className="h-4 w-4 text-primary" />
            </div>
            <p className="text-sm font-bold text-foreground truncate">{topSale.category}</p>
          </div>
          <p className="mt-2 text-xl font-extrabold text-foreground">
            {formatCurrency(topSale.amount, cc)}
          </p>
          {topSale.percentage > 0 && (
            <div className="mt-2">
              <div className="h-1.5 rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-success"
                  style={{ width: `${topSale.percentage}%` }}
                />
              </div>
              <p className="mt-1 text-[10px] font-semibold text-muted-foreground">{topSale.percentage}% of sales</p>
            </div>
          )}
        </div>

        <div className="rounded-3xl bg-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-destructive">Top Expense</p>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary">
              <TopExpenseIcon className="h-4 w-4 text-destructive" />
            </div>
            <p className="text-sm font-bold text-foreground truncate">{topExpense.category}</p>
          </div>
          <p className="mt-2 text-xl font-extrabold text-foreground">
            {formatCurrency(topExpense.amount, cc)}
          </p>
          {topExpense.percentage > 0 && (
            <div className="mt-2">
              <div className="h-1.5 rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-destructive"
                  style={{ width: `${topExpense.percentage}%` }}
                />
              </div>
              <p className="mt-1 text-[10px] font-semibold text-muted-foreground">{topExpense.percentage}% of expenses</p>
            </div>
          )}
        </div>
      </div>

      {/* Category Breakdown Charts */}
      {(salesBreakdown.length > 0 || expenseBreakdown.length > 0) && (
        <div className="mt-6 space-y-4">
          {salesBreakdown.length > 0 && (
            <BreakdownChart
              title="Sales by Category"
              data={salesBreakdown}
              catIconMap={catIconMap}
              cc={cc}
              variant="sale"
            />
          )}
          {expenseBreakdown.length > 0 && (
            <BreakdownChart
              title="Expenses by Category"
              data={expenseBreakdown}
              catIconMap={catIconMap}
              cc={cc}
              variant="expense"
            />
          )}
        </div>
      )}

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

/* ── Category Breakdown Chart ── */

const SALE_COLORS = [
  "hsl(214 100% 37%)",   // primary
  "hsl(214 100% 50%)",   // primary-container
  "hsl(214 80% 62%)",
  "hsl(214 60% 74%)",
  "hsl(214 40% 84%)",
];

const EXPENSE_COLORS = [
  "hsl(0 84% 60%)",      // destructive
  "hsl(0 70% 70%)",
  "hsl(0 55% 78%)",
  "hsl(20 80% 60%)",
  "hsl(35 80% 55%)",
];

const BreakdownChart = ({
  title,
  data,
  catIconMap,
  cc,
  variant,
}: {
  title: string;
  data: { name: string; amount: number; percentage: number }[];
  catIconMap: Record<string, string>;
  cc: string;
  variant: "sale" | "expense";
}) => {
  const colors = variant === "sale" ? SALE_COLORS : EXPENSE_COLORS;

  return (
    <div className="rounded-3xl bg-card p-5">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{title}</p>

      {/* Stacked horizontal bar */}
      <div className="mt-4 flex h-4 overflow-hidden rounded-full">
        {data.map((item, i) => (
          <div
            key={item.name}
            style={{
              width: `${Math.max(item.percentage, 2)}%`,
              backgroundColor: colors[i % colors.length],
            }}
            className="transition-all"
          />
        ))}
      </div>

      {/* Legend */}
      <div className="mt-4 space-y-2.5">
        {data.map((item, i) => {
          const CatIcon = getIconComponent(catIconMap[item.name] ?? "tag");
          return (
            <div key={item.name} className="flex items-center gap-3">
              <div
                className="h-3 w-3 rounded-full shrink-0"
                style={{ backgroundColor: colors[i % colors.length] }}
              />
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary shrink-0">
                <CatIcon className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-foreground truncate">{item.name}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-bold text-foreground">
                  {formatCurrency(item.amount, cc, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                </p>
                <p className="text-[10px] text-muted-foreground">{item.percentage}%</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default InsightsScreen;
