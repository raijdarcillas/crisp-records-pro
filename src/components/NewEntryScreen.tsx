import { useState } from "react";
import { X, BookOpen, Camera, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type EntryType = "sale" | "expense";
type PaymentMethod = "bank" | "cash";

interface NewEntryScreenProps {
  defaultType?: EntryType;
  onClose: () => void;
  onSave: (entry: {
    type: EntryType;
    amount: string;
    source: string;
    paymentMethod: PaymentMethod;
    notes: string;
  }) => void;
}

const sources = ["Consulting", "Licensing", "Retainer", "Assets"];

const NewEntryScreen = ({ defaultType = "sale", onClose, onSave }: NewEntryScreenProps) => {
  const [type, setType] = useState<EntryType>(defaultType);
  const [amount, setAmount] = useState("");
  const [selectedSource, setSelectedSource] = useState("Consulting");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bank");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("transactions").insert({
      type,
      amount: parseFloat(amount),
      source: selectedSource,
      payment_method: paymentMethod,
      notes: notes || null,
    });
    setSaving(false);
    if (error) {
      toast.error("Failed to save transaction");
      return;
    }
    toast.success("Transaction saved!");
    onSave({ type, amount, source: selectedSource, paymentMethod, notes });
  };

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 30, stiffness: 300 }}
      className="fixed inset-0 z-50 flex flex-col bg-background"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="text-foreground">
            <X className="h-6 w-6" />
          </button>
          <h2 className="font-serif text-xl font-bold text-foreground">New Entry</h2>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold">
          <span className="text-[10px] font-bold text-primary-foreground">🐱</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-32">
        {/* Type Toggle */}
        <div className="mt-4 flex rounded-xl bg-secondary p-1">
          <button
            onClick={() => setType("sale")}
            className={`flex-1 rounded-lg py-3 text-sm font-semibold transition-all ${
              type === "sale"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            Sale
          </button>
          <button
            onClick={() => setType("expense")}
            className={`flex-1 rounded-lg py-3 text-sm font-semibold transition-all ${
              type === "expense"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            Expense
          </button>
        </div>

        {/* Amount */}
        <div className="mt-6">
          <label className="text-[11px] font-semibold uppercase tracking-widest text-label">
            Amount
          </label>
          <div className="mt-2 flex items-center rounded-2xl bg-secondary px-5 py-5">
            <span className="mr-2 text-2xl font-bold text-muted-foreground">₱</span>
            <input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="flex-1 bg-transparent text-3xl font-bold text-foreground placeholder-muted-foreground/40 outline-none"
            />
          </div>
        </div>

        {/* Source */}
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-semibold uppercase tracking-widest text-label">
              Source
            </label>
            <button className="text-sm font-semibold text-foreground">Manage</button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {sources.map((source) => (
              <button
                key={source}
                onClick={() => setSelectedSource(source)}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
                  selectedSource === source
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {source}
              </button>
            ))}
            <button className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-muted-foreground">
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Payment Method */}
        <div className="mt-6">
          <label className="text-[11px] font-semibold uppercase tracking-widest text-label">
            Payment Method
          </label>
          <div className="mt-3 flex gap-3">
            <button
              onClick={() => setPaymentMethod("bank")}
              className={`flex flex-1 items-center gap-3 rounded-2xl border-2 p-4 transition-all ${
                paymentMethod === "bank"
                  ? "border-primary bg-card"
                  : "border-transparent bg-secondary"
              }`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-foreground">Bank Transfer</p>
                <p className="text-[10px] uppercase tracking-wider text-label">Main Ledger</p>
              </div>
            </button>
            <button
              onClick={() => setPaymentMethod("cash")}
              className={`flex flex-1 items-center gap-3 rounded-2xl border-2 p-4 transition-all ${
                paymentMethod === "cash"
                  ? "border-primary bg-card"
                  : "border-transparent bg-secondary"
              }`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                <Camera className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-foreground">Cash</p>
                <p className="text-[10px] uppercase tracking-wider text-label">Handover</p>
              </div>
            </button>
          </div>
        </div>

        {/* Notes */}
        <div className="mt-6">
          <label className="text-[11px] font-semibold uppercase tracking-widest text-label">
            Notes
          </label>
          <textarea
            placeholder="e.g. Q3 performance bonus or project milestone..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="mt-2 w-full resize-y rounded-2xl bg-secondary p-4 text-sm text-foreground placeholder-muted-foreground/50 outline-none"
          />
        </div>
      </div>

      {/* Save Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-background p-5 pt-2">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-base font-bold text-primary-foreground shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
        >
          <BookOpen className="h-5 w-5" />
          {saving ? "Saving..." : "Save Transaction"}
        </button>
      </div>
    </motion.div>
  );
};

export default NewEntryScreen;
