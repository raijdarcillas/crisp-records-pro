import { FileText, ClipboardList, ArrowRight, TrendingUp, TrendingDown, Pencil, Trash2, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useWeeklyStats, useRecentTransactions, Transaction } from "@/hooks/useTransactions";
import { formatCurrency } from "@/lib/currency";
import { getIconComponent, DEFAULT_SALES_CATEGORIES, DEFAULT_EXPENSE_CATEGORIES } from "@/lib/categories";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState } from "react";

interface LedgerHomeProps {
  onMadeSale: () => void;
  onRecordExpense: () => void;
  onEditTransaction?: (t: Transaction) => void;
}

const LedgerHome = ({ onMadeSale, onRecordExpense, onEditTransaction }: LedgerHomeProps) => {
  const { profile, user } = useAuth();
  const cc = profile?.currency ?? "PHP";
  const { revenue, expenses, profit, orders, ordGrowth, profitGrowth } = useWeeklyStats();
  const recentGroups = useRecentTransactions();
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showAllTransactions, setShowAllTransactions] = useState(false);

  const businessName = profile?.business_name || "Your Business";
  const nameParts = businessName.split(" ");
  const firstLine = nameParts.slice(0, Math.ceil(nameParts.length / 2)).join(" ");
  const secondLine = nameParts.slice(Math.ceil(nameParts.length / 2)).join(" ");

  // Build a lookup of category name -> icon
  const allCats = [
    ...(profile?.sales_categories ?? DEFAULT_SALES_CATEGORIES),
    ...(profile?.expense_categories ?? DEFAULT_EXPENSE_CATEGORIES),
  ];
  const catIconMap: Record<string, string> = {};
  allCats.forEach((c) => { catIconMap[c.name] = c.icon; });

  const handleDelete = async (id: string) => {
    setConfirmDeleteId(null);
    setDeletingId(id);
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete transaction");
    } else {
      toast.success("Transaction deleted");
      await queryClient.invalidateQueries({ queryKey: ["transactions", user?.id] });
    }
    setDeletingId(null);
  };

  return (
    <div className="px-5 pb-28">
      {/* Welcome */}
      <div className="py-6">
        <p className="text-xs font-bold uppercase tracking-widest text-primary">Welcome Back</p>
        <h1 className="mt-1 text-3xl font-extrabold text-foreground leading-tight">
          {firstLine}<br />{secondLine}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
          Your digital companion is ready to help you grow today. What's the latest update?
        </p>
      </div>

      {/* Action Cards */}
      <div className="space-y-4">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onMadeSale}
          className="group relative w-full rounded-3xl bg-card p-6 text-left transition-all"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary">
            <FileText className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-foreground pr-14">Made a Sale</h3>
          <p className="mt-1 text-sm text-muted-foreground pr-14">
            Track new revenue and update your inventory automatically.
          </p>
          <div className="absolute bottom-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-primary to-primary-container text-primary-foreground shadow-md">
            <ArrowRight className="h-5 w-5" />
          </div>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onRecordExpense}
          className="group relative w-full rounded-3xl bg-card p-6 text-left transition-all"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary">
            <ClipboardList className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold text-foreground pr-14">Recorded an Expense</h3>
          <p className="mt-1 text-sm text-muted-foreground pr-14">
            Snap a receipt or log costs to keep your margins healthy.
          </p>
          <div className="absolute bottom-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-primary to-primary-container text-primary-foreground shadow-md">
            <ArrowRight className="h-5 w-5" />
          </div>
        </motion.button>
      </div>

      {/* Weekly Snapshot */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Weekly Snapshot</h2>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-3xl bg-secondary p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Profit</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className={`text-2xl font-extrabold ${profit >= 0 ? "text-foreground" : "text-destructive"}`}>
                {formatCurrency(profit, cc, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
              {profitGrowth !== 0 && (
                <span className={`flex items-center text-xs font-semibold ${profitGrowth > 0 ? "text-success" : "text-destructive"}`}>
                  {profitGrowth > 0 ? <TrendingUp className="mr-0.5 h-3 w-3" /> : <TrendingDown className="mr-0.5 h-3 w-3" />}
                  {Math.abs(profitGrowth)}%
                </span>
              )}
            </div>
          </div>
          <div className="rounded-3xl bg-secondary p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Orders</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-foreground">{orders}</span>
              {ordGrowth !== 0 && (
                <span className={`flex items-center text-xs font-semibold ${ordGrowth > 0 ? "text-success" : "text-destructive"}`}>
                  {ordGrowth > 0 ? <TrendingUp className="mr-0.5 h-3 w-3" /> : <TrendingDown className="mr-0.5 h-3 w-3" />}
                  {Math.abs(ordGrowth)}%
                </span>
              )}
            </div>
          </div>
          <div className="rounded-3xl bg-secondary p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Revenue</p>
            <span className="mt-2 text-lg font-bold text-success">
              {formatCurrency(revenue, cc, { minimumFractionDigits: 0, maximumFractionDigits: 0, showSign: true })}
            </span>
          </div>
          <div className="rounded-3xl bg-secondary p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Expenses</p>
            <span className="mt-2 text-lg font-bold text-destructive">
              {formatCurrency(-expenses, cc, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </span>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      {recentGroups.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-bold text-foreground mb-4">Recent Activity</h2>
          <div className="space-y-5">
            {(() => {
              // Flatten all transactions to limit to 5
              const allTxns = recentGroups.flatMap(g => g.transactions.map(t => ({ ...t, groupLabel: g.label, groupDate: g.date })));
              const visibleTxns = showAllTransactions ? allTxns : allTxns.slice(0, 5);
              const hasMore = allTxns.length > 5;

              // Re-group visible transactions
              const visibleGroups: { label: string; date: string; transactions: typeof allTxns }[] = [];
              visibleTxns.forEach(t => {
                const existing = visibleGroups.find(g => g.label === t.groupLabel && g.date === t.groupDate);
                if (existing) existing.transactions.push(t);
                else visibleGroups.push({ label: t.groupLabel, date: t.groupDate, transactions: [t] });
              });

              return (
                <>
                  {visibleGroups.map(({ label, date, transactions }) => (
              <div key={`${label}-${date}`}>
                <div className="flex items-baseline gap-2 mb-2">
                  <p className={`text-xs font-bold uppercase tracking-widest ${label === "Today" ? "text-primary" : "text-muted-foreground"}`}>
                    {label}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{date}</p>
                </div>
                <div className="space-y-2">
                  {transactions.map((t) => {
                    const catIcon = catIconMap[t.source] ?? "tag";
                    const CatIcon = getIconComponent(catIcon);
                    return (
                      <div key={t.id} className="flex items-center gap-3 rounded-3xl bg-card p-4 group">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary">
                          <CatIcon className={`h-5 w-5 ${t.type === "sale" ? "text-primary" : "text-destructive"}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-foreground truncate">{t.source}</p>
                          <p className="text-xs text-muted-foreground truncate">{t.notes || t.payment_method}</p>
                        </div>
                        <div className="text-right shrink-0 flex items-center gap-2">
                          <div>
                            <p className={`text-sm font-bold ${t.type === "sale" ? "text-success" : "text-destructive"}`}>
                              {formatCurrency(t.type === "sale" ? t.amount : -t.amount, cc, { showSign: true })}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {format(new Date(t.created_at), "h:mm a")}
                            </p>
                          </div>
                          <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => { e.stopPropagation(); onEditTransaction?.(t); }}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary text-muted-foreground hover:text-primary transition-colors"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(t.id); }}
                              disabled={deletingId === t.id}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary text-muted-foreground hover:text-destructive transition-colors disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
                  {hasMore && !showAllTransactions && (
                    <button
                      onClick={() => setShowAllTransactions(true)}
                      className="w-full rounded-2xl bg-secondary py-3 text-sm font-bold text-primary transition-all active:scale-[0.98]"
                    >
                      View More
                    </button>
                  )}
                  {showAllTransactions && hasMore && (
                    <button
                      onClick={() => setShowAllTransactions(false)}
                      className="w-full rounded-2xl bg-secondary py-3 text-sm font-bold text-muted-foreground transition-all active:scale-[0.98]"
                    >
                      Show Less
                    </button>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 px-8" onClick={() => setConfirmDeleteId(null)}>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm rounded-3xl bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 mx-auto">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <h3 className="mt-4 text-center text-lg font-extrabold text-foreground">Delete Transaction?</h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              This action cannot be undone. The transaction will be permanently removed from your ledger.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 rounded-2xl bg-secondary py-3 text-sm font-bold text-foreground transition-all active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDeleteId)}
                className="flex-1 rounded-2xl bg-destructive py-3 text-sm font-bold text-destructive-foreground transition-all active:scale-[0.98]"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default LedgerHome;
