import { CheckCircle2, TrendingUp, Shield } from "lucide-react";
import { motion } from "framer-motion";

interface SuccessScreenProps {
  amount: string;
  type: "sale" | "expense";
  onViewLedger: () => void;
}

const SuccessScreen = ({ amount, type, onViewLedger }: SuccessScreenProps) => {
  const displayAmount = parseFloat(amount || "0").toFixed(2);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-50 flex flex-col bg-background"
    >
      <div className="flex-1 overflow-y-auto px-5 pb-28 pt-16">
        {/* Success Icon */}
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
            className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-secondary"
          >
            <CheckCircle2 className="h-12 w-12 text-primary" />
          </motion.div>

          <h1 className="font-serif text-3xl text-foreground">Transaction Saved!</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Your record has been securely archived into the ledger.
          </p>
        </div>

        {/* Reflection Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 rounded-2xl bg-peach p-6"
        >
          <p className="text-[11px] font-semibold uppercase tracking-widest text-label">
            Reflection Mode
          </p>
          <h3 className="mt-2 font-serif text-2xl text-foreground">
            You {type === "sale" ? "earned" : "spent"} ₱{displayAmount} today
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            A 12% {type === "sale" ? "increase" : "decrease"} compared to yesterday's closing ledger.
          </p>
          <TrendingUp className="mt-2 h-16 w-16 text-peach-dark opacity-40" />
        </motion.div>

        {/* Top Expense Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-4 rounded-2xl bg-card p-6 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-[11px] font-semibold uppercase tracking-widest text-label">
              Top Expense
            </span>
          </div>
          <h3 className="mt-3 font-serif text-2xl text-foreground">Sugar</h3>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-lg font-bold text-gold">₱120.00</span>
            <span className="text-xs italic text-muted-foreground">Captured 2 mins ago</span>
          </div>
        </motion.div>
      </div>

      {/* View Ledger Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-background p-5 pt-2">
        <button
          onClick={onViewLedger}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-base font-bold text-primary-foreground shadow-lg transition-transform active:scale-[0.98]"
        >
          View Ledger
        </button>
      </div>
    </motion.div>
  );
};

export default SuccessScreen;
