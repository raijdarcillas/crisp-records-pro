import { CheckCircle, TrendingUp, FileText, Zap, ArrowRight, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

const barData = [35, 50, 40, 55, 45, 80, 90];

const InsightsScreen = () => {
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

      {/* Toast-like saved banner */}
      <motion.div
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex items-center gap-3 rounded-3xl bg-card p-4 mb-6"
      >
        <CheckCircle className="h-6 w-6 text-success shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-bold text-foreground">Transaction saved</p>
          <p className="text-xs text-muted-foreground">Your ledger has been updated successfully.</p>
        </div>
        <button className="text-sm font-bold text-primary">Undo</button>
      </motion.div>

      {/* Daily Earnings Card */}
      <div className="rounded-3xl bg-secondary p-6">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Daily Earnings</p>
          <span className="flex items-center text-xs font-semibold text-success">
            <TrendingUp className="mr-0.5 h-3 w-3" /> 12.5%
          </span>
        </div>
        <p className="mt-3 text-4xl font-extrabold text-foreground">$2,482.00</p>
        {/* Mini bar chart */}
        <div className="mt-5 flex items-end gap-2 h-20">
          {barData.map((h, i) => (
            <div
              key={i}
              className={`flex-1 rounded-lg transition-all ${
                i >= 5 ? "bg-gradient-to-t from-primary to-primary-container" : "bg-muted"
              }`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>

      {/* Top Expense */}
      <div className="mt-4 rounded-3xl bg-card p-5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Top Expense</p>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary">
            <FileText className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Cloud Services</p>
            <p className="text-xs text-muted-foreground">Architecture & Storage</p>
          </div>
        </div>
        <p className="mt-3 text-2xl font-extrabold text-foreground">$840.00</p>
        <div className="mt-2 flex items-center gap-2">
          <div className="h-2 flex-1 rounded-full bg-secondary">
            <div className="h-full w-[34%] rounded-full bg-gradient-to-r from-primary to-primary-container" />
          </div>
          <span className="text-xs font-semibold text-muted-foreground">34% of budget</span>
        </div>
      </div>

      {/* Weekly Pulse */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Weekly Pulse</h2>
          <button className="flex items-center text-sm font-semibold text-primary">
            View Full History <ArrowRight className="ml-1 h-4 w-4" />
          </button>
        </div>

        {/* Timeline */}
        <div className="mt-5 space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Monday</p>
            <p className="text-[10px] text-muted-foreground">Oct 24</p>
            <div className="mt-2 flex items-center gap-3 rounded-3xl bg-card p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary">
                <FileText className="h-5 w-5 text-gold" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-foreground">Client Retainer Payment</p>
                <p className="text-xs text-muted-foreground">Project: "Aurora Ecosystem"</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-success">+$1,500.00</p>
                <p className="text-[10px] text-muted-foreground">Processed</p>
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Tuesday</p>
            <p className="text-[10px] text-muted-foreground">Oct 25</p>
            <div className="mt-2 flex items-center gap-3 rounded-3xl bg-card p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary">
                <FileText className="h-5 w-5 text-destructive" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-foreground">Office Lease</p>
                <p className="text-xs text-muted-foreground">WeWork – Suite 402</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-destructive">-$2,100.00</p>
                <p className="text-[10px] text-muted-foreground">Recurring</p>
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary">Today</p>
            <p className="text-[10px] text-muted-foreground">Oct 26</p>
            <div className="mt-2 flex items-center gap-3 rounded-3xl bg-card p-4 border-l-4 border-primary">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent">
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-foreground">Magic Insights Generated</p>
                <p className="text-xs text-muted-foreground">Your profit margin increased by 4% this month.</p>
              </div>
              <button className="rounded-xl bg-gradient-to-r from-primary to-primary-container px-4 py-2 text-xs font-bold text-primary-foreground">
                Read
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsightsScreen;
