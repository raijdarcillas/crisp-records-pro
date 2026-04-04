import { Camera, Package, ArrowUpRight, Plus } from "lucide-react";

interface LedgerHomeProps {
  onMadeSale: () => void;
  onRecordExpense: () => void;
}

const LedgerHome = ({ onMadeSale, onRecordExpense }: LedgerHomeProps) => {
  return (
    <div className="px-5 pb-28">
      {/* Greeting */}
      <div className="py-6 text-center">
        <h1 className="font-serif text-3xl text-foreground">
          Hi <span className="text-gold">Bloom Artisan Bakery</span>!
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Have you made a sale or an expense today? Let's record your progress.
        </p>
      </div>

      {/* Action Cards */}
      <div className="space-y-4">
        <button
          onClick={onMadeSale}
          className="group relative w-full rounded-2xl bg-card p-6 text-left shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-secondary">
            <Camera className="h-6 w-6 text-primary" />
          </div>
          <ArrowUpRight className="absolute right-5 top-6 h-5 w-5 text-muted-foreground opacity-50 transition-opacity group-hover:opacity-100" />
          <h3 className="font-serif text-xl text-foreground">Made a Sale</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Capture new revenue and update your ledger.
          </p>
        </button>

        <button
          onClick={onRecordExpense}
          className="group relative w-full rounded-2xl bg-card p-6 text-left shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent">
            <Package className="h-6 w-6 text-gold" />
          </div>
          <Plus className="absolute right-5 top-6 h-5 w-5 text-muted-foreground opacity-50 transition-opacity group-hover:opacity-100" />
          <h3 className="font-serif text-xl text-foreground">Recorded an Expense</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Log supplies, utilities, or operating costs.
          </p>
        </button>
      </div>

      {/* Weekly Summary */}
      <div className="mt-10 space-y-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-label">Weekly Summary</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-serif text-3xl font-bold text-foreground">124</span>
            <span className="text-sm font-medium text-gold">Transactions</span>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-label">Active Insights</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-serif text-3xl font-bold text-foreground">3</span>
            <span className="text-sm font-medium text-gold">Opportunities</span>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-label">Status</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-success" />
            <span className="text-sm font-medium text-foreground">Synchronized</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LedgerHome;
