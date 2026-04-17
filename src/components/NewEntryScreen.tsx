import { useState } from "react";
import { HelpCircle, Camera, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getCurrencyInfo } from "@/lib/currency";
import { Category, getIconComponent, DEFAULT_SALES_CATEGORIES, DEFAULT_EXPENSE_CATEGORIES } from "@/lib/categories";
import bizfriendLogo from "@/assets/bizfriend-logo.png";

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
  /** If provided, pre-fill fields for editing */
  editTransaction?: {
    id: string;
    type: EntryType;
    amount: number;
    source: string;
    payment_method: string;
    notes: string | null;
  };
}

const NewEntryScreen = ({ defaultType = "expense", onClose, onSave, editTransaction }: NewEntryScreenProps) => {
  const { user, profile } = useAuth();
  const queryClient = useQueryClient();
  const cc = getCurrencyInfo(profile?.currency);
  const [type] = useState<EntryType>(editTransaction?.type ?? defaultType);

  const categories: Category[] = type === "sale"
    ? (profile?.sales_categories ?? DEFAULT_SALES_CATEGORIES)
    : (profile?.expense_categories ?? DEFAULT_EXPENSE_CATEGORIES);

  const [amount, setAmount] = useState(editTransaction ? String(editTransaction.amount) : "");
  const [selectedSource, setSelectedSource] = useState(editTransaction?.source ?? categories[0]?.name ?? "Other");
  const [paymentMethod] = useState<PaymentMethod>((editTransaction?.payment_method as PaymentMethod) ?? "bank");
  const [notes, setNotes] = useState(editTransaction?.notes ?? "");
  const [saving, setSaving] = useState(false);

  const isEditing = !!editTransaction;

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    setSaving(true);

    if (isEditing) {
      const { error } = await supabase
        .from("transactions")
        .update({
          amount: parseFloat(amount),
          source: selectedSource,
          payment_method: paymentMethod,
          notes: notes || null,
        })
        .eq("id", editTransaction.id);
      setSaving(false);
      if (error) {
        toast.error("Failed to update transaction");
        return;
      }
      toast.success("Transaction updated!");
    } else {
      const { error } = await supabase.from("transactions").insert({
        type,
        amount: parseFloat(amount),
        source: selectedSource,
        payment_method: paymentMethod,
        notes: notes || null,
        user_id: user?.id,
      });
      setSaving(false);
      if (error) {
        toast.error("Failed to save transaction");
        return;
      }
      toast.success("Transaction saved!");
    }

    await queryClient.invalidateQueries({ queryKey: ["transactions", user?.id] });
    onSave({ type, amount, source: selectedSource, paymentMethod, notes });
  };

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 30, stiffness: 300 }}
      className="fixed inset-0 z-50 mx-auto flex max-w-lg flex-col bg-background"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2.5">
          <img src={bizfriendLogo} alt="BizFriend" className="h-7 w-7 rounded-lg" />
          <span className="text-base font-extrabold text-primary">BizFriend</span>
        </div>
        <button onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-muted-foreground">
          <HelpCircle className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-40">
        <div className="py-4">
          <h1 className="text-3xl font-extrabold text-foreground">
            {isEditing ? "Edit Transaction" : "New Transaction"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isEditing
              ? "Update the details of your transaction."
              : "Let's record your latest business movement together."}
          </p>
        </div>

        {/* Amount */}
        <div className="mt-4 rounded-3xl bg-card p-6">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Transaction Amount
          </p>
          <div className="mt-3 flex items-center">
            <span className="mr-2 text-3xl font-bold text-muted-foreground/50">{cc.symbol}</span>
            <input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="flex-1 bg-transparent text-4xl font-extrabold text-foreground placeholder-muted-foreground/30 outline-none"
            />
          </div>
          <div className="mt-3 h-0.5 bg-secondary" />
        </div>

        {/* Category */}
        <div className="mt-6">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Category
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            {categories.map((cat) => {
              const isSelected = selectedSource === cat.name;
              const IconComp = getIconComponent(cat.icon);
              return (
                <button
                  key={cat.name}
                  onClick={() => setSelectedSource(cat.name)}
                  className={`flex items-center gap-2 rounded-2xl py-3 px-4 text-xs font-semibold transition-all ${
                    isSelected
                      ? "bg-gradient-to-r from-primary to-primary-container text-primary-foreground shadow-lg shadow-primary/20"
                      : "bg-card text-muted-foreground"
                  }`}
                >
                  <IconComp className="h-4 w-4" />
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Notes */}
        <div className="mt-6">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Description & Notes
          </p>
          <textarea
            placeholder="What was this for?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="mt-3 w-full resize-none rounded-3xl bg-card p-5 text-sm text-foreground placeholder-muted-foreground/50 outline-none"
          />
        </div>

        {/* Add Receipt */}
        {!isEditing && (
          <div className="mt-4 rounded-3xl border-2 border-dashed border-border bg-card p-6 text-center">
            <Camera className="mx-auto h-8 w-8 text-muted-foreground/40" />
            <p className="mt-2 text-sm font-bold text-foreground">Add Receipt</p>
            <p className="text-xs text-muted-foreground">Capture or upload photo</p>
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="absolute bottom-0 left-0 right-0 bg-background px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-primary to-primary-container py-4 text-base font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-transform active:scale-[0.98] disabled:opacity-60"
        >
          <CheckCircle className="h-5 w-5" />
          {saving ? "Saving..." : isEditing ? "Update Transaction" : "Save Transaction"}
        </button>
        <button onClick={onClose} className="mt-3 w-full py-2 text-center text-sm font-bold uppercase tracking-widest text-muted-foreground">
          {isEditing ? "Cancel" : "Discard Changes"}
        </button>
      </div>
    </motion.div>
  );
};

export default NewEntryScreen;
