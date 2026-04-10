import { FileText, ClipboardList, ArrowRight, TrendingUp, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";

interface LedgerHomeProps {
  onMadeSale: () => void;
  onRecordExpense: () => void;
}

const LedgerHome = ({ onMadeSale, onRecordExpense }: LedgerHomeProps) => {
  const { profile } = useAuth();
  const businessName = profile?.business_name || "Your Business";
  const nameParts = businessName.split(" ");
  const firstLine = nameParts.slice(0, Math.ceil(nameParts.length / 2)).join(" ");
  const secondLine = nameParts.slice(Math.ceil(nameParts.length / 2)).join(" ");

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
          <h3 className="text-xl font-bold text-foreground">Made a Sale</h3>
          <p className="mt-1 text-sm text-muted-foreground">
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
          <h3 className="text-xl font-bold text-foreground">Recorded an Expense</h3>
          <p className="mt-1 text-sm text-muted-foreground">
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
          <button className="text-sm font-semibold text-primary">View Ledger</button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-3xl bg-secondary p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Revenue</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-foreground">$4,820</span>
              <span className="flex items-center text-xs font-semibold text-success">
                <TrendingUp className="mr-0.5 h-3 w-3" />12%
              </span>
            </div>
          </div>
          <div className="rounded-3xl bg-secondary p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Orders</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-foreground">142</span>
              <span className="flex items-center text-xs font-semibold text-success">
                <TrendingUp className="mr-0.5 h-3 w-3" />5%
              </span>
            </div>
          </div>
        </div>

        {/* Companion Insight */}
        <div className="mt-3 rounded-3xl bg-card p-5">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-primary-container">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-sm font-bold text-foreground">Digital Companion Insight</span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Sourdough sales are up <span className="font-bold text-foreground">24%</span> compared to last Tuesday. Consider prepping an extra batch for the morning rush.
          </p>
        </div>
      </div>

      {/* Magic Replay Card */}
      <div className="mt-4 overflow-hidden rounded-3xl bg-card">
        <div className="h-40 bg-gradient-to-br from-primary/10 to-primary-container/10 flex items-center justify-center">
          <div className="text-6xl">🥐</div>
        </div>
        <div className="p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Magic Replay</p>
          <h3 className="mt-2 text-xl font-bold text-foreground leading-snug">
            Ready to launch your summer croissant series?
          </h3>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            BizFriend analyzed your local market trends. Artisan pastries are peaking this weekend.
          </p>
          <button className="mt-4 rounded-2xl bg-gradient-to-r from-primary to-primary-container px-6 py-3 text-sm font-bold text-primary-foreground shadow-md shadow-primary/20">
            Start Planning
          </button>
        </div>
      </div>
    </div>
  );
};

export default LedgerHome;
