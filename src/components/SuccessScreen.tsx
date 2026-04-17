import { CheckCircle2, TrendingUp, TrendingDown } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { formatCurrency } from "@/lib/currency";
import { useDailyEarnings } from "@/hooks/useTransactions";

interface SuccessScreenProps {
  amount: string;
  type: "sale" | "expense";
  onViewLedger: () => void;
}

const SuccessScreen = ({ amount, type, onViewLedger }: SuccessScreenProps) => {
  const { profile } = useAuth();
  const cc = (profile as any)?.currency ?? "PHP";
  const displayAmount = formatCurrency(parseFloat(amount || "0"), cc);
  const { todayRevenue, todayExpenses, todayProfit, barData } = useDailyEarnings();

  // Compare today vs yesterday (barData[5] = yesterday, barData[6] = today)
  const yesterdayRevenue = barData[5] ?? 0;
  const todayRev = barData[6] ?? 0;
  const changePercent = yesterdayRevenue > 0
    ? Math.round(((todayRev - yesterdayRevenue) / yesterdayRevenue) * 100)
    : 0;
  const isUp = changePercent >= 0;

  const summaryAmount = type === "sale" ? todayRevenue : todayExpenses;
  const summaryLabel = type === "sale" ? "earned" : "spent";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-50 mx-auto flex max-w-lg flex-col bg-background"
    >
      <div className="flex-1 overflow-y-auto px-5 pb-28 pt-16">
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
            className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-primary-container shadow-xl shadow-primary/20"
          >
            <CheckCircle2 className="h-12 w-12 text-primary-foreground" />
          </motion.div>

          <h1 className="text-3xl font-extrabold text-foreground">Transaction Saved!</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Your record has been securely archived into the ledger.
          </p>
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 rounded-3xl bg-accent p-6"
        >
          <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
            Today's Summary
          </p>
          <h3 className="mt-2 text-2xl font-extrabold text-foreground">
            You {summaryLabel} {formatCurrency(summaryAmount, cc)} today
          </h3>
          {type === "sale" && yesterdayRevenue > 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              {isUp ? "Up" : "Down"} {Math.abs(changePercent)}% compared to yesterday's sales.
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              Today's net profit: {formatCurrency(todayProfit, cc)}
            </p>
          )}
          {isUp ? (
            <TrendingUp className="mt-2 h-16 w-16 text-primary opacity-20" />
          ) : (
            <TrendingDown className="mt-2 h-16 w-16 text-destructive opacity-20" />
          )}
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 bg-background px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
        <button
          onClick={onViewLedger}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-primary-container py-4 text-base font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-transform active:scale-[0.98]"
        >
          View Ledger
        </button>
      </div>
    </motion.div>
  );
};

export default SuccessScreen;
