import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Sparkles, ArrowRight, ArrowLeft, MapPin, Check, Plus, X,
} from "lucide-react";
import { CURRENCIES, CurrencyInfo } from "@/lib/currency";
import {
  Category, DEFAULT_SALES_CATEGORIES, DEFAULT_EXPENSE_CATEGORIES,
} from "@/lib/categories";
import OnboardingCategoryStep from "@/components/OnboardingCategoryStep";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import bizfriendLogo from "@/assets/bizfriend-logo.png";

const TOTAL_STEPS = 8;

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -300 : 300, opacity: 0 }),
};

interface OnboardingFlowProps {
  onComplete: () => void;
}

const OnboardingFlow = ({ onComplete }: OnboardingFlowProps) => {
  const { user, refreshProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [saving, setSaving] = useState(false);

  // Form state
  const [businessName, setBusinessName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [location, setLocation] = useState("");
  const [currency, setCurrency] = useState("PHP");
  const [salesCategories, setSalesCategories] = useState<Category[]>([]);
  const [expenseCategories, setExpenseCategories] = useState<Category[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step >= 2 && step <= 4) {
      setTimeout(() => inputRef.current?.focus(), 350);
    }
  }, [step]);

  const goNext = () => { setDirection(1); setStep((s) => Math.min(s + 1, TOTAL_STEPS)); };
  const goBack = () => { setDirection(-1); setStep((s) => Math.max(s - 1, 1)); };

  const canProceed = () => {
    if (step === 2) return businessName.trim().length > 0;
    if (step === 3) return ownerName.trim().length > 0;
    if (step === 6) return salesCategories.length >= 1;
    if (step === 7) return expenseCategories.length >= 1;
    return true;
  };

  const handleFinish = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          business_name: businessName.trim(),
          owner_name: ownerName.trim(),
          location: location.trim() || null,
          currency,
          sales_categories: salesCategories as any,
          expense_categories: expenseCategories as any,
          display_name: ownerName.trim(),
        })
        .eq("user_id", user.id);

      if (error) throw error;
      await refreshProfile();
      onComplete();
    } catch (e: any) {
      toast.error(e.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const addCategory = (
    list: Category[],
    setList: (c: Category[]) => void,
    name: string,
    clearInput: () => void
  ) => {
    const trimmed = name.trim();
    if (!trimmed || list.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) return;
    setList([...list, { name: trimmed, icon: "tag" }]);
    clearInput();
  };

  const removeCategory = (list: Category[], setList: (c: Category[]) => void, idx: number) => {
    setList(list.filter((_, i) => i !== idx));
  };

  const toggleDefault = (
    list: Category[],
    setList: (c: Category[]) => void,
    cat: Category
  ) => {
    const exists = list.some((c) => c.name === cat.name);
    if (exists) {
      setList(list.filter((c) => c.name !== cat.name));
    } else {
      setList([...list, cat]);
    }
  };

  const currencyInfo = CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0];

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="flex flex-col items-center text-center px-2">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-accent">
              <img src={bizfriendLogo} alt="BizFriend" className="h-14 w-14 rounded-2xl" />
            </div>
            <h1 className="text-2xl font-extrabold text-foreground">Welcome to BizFriend! 🎉</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground max-w-[280px]">
              Your friendly business companion. Let's get your business set up in just a minute!
            </p>
            <Sparkles className="mt-6 h-5 w-5 text-primary animate-pulse" />
          </div>
        );

      case 2:
        return (
          <div className="w-full px-2">
            <h2 className="text-xl font-bold text-foreground">What's your business called?</h2>
            <p className="mt-1 text-sm text-muted-foreground">This is how it'll appear in your records.</p>
            <input
              ref={inputRef}
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Bloom Bakery"
              maxLength={100}
              className="mt-6 w-full rounded-2xl bg-card py-3.5 px-4 text-sm text-foreground placeholder-muted-foreground/60 outline-none ring-1 ring-border focus:ring-2 focus:ring-primary"
              onKeyDown={(e) => e.key === "Enter" && canProceed() && goNext()}
            />
          </div>
        );

      case 3:
        return (
          <div className="w-full px-2">
            <h2 className="text-xl font-bold text-foreground">And your name? 👋</h2>
            <p className="mt-1 text-sm text-muted-foreground">So we know who's running the show!</p>
            <input
              ref={inputRef}
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="e.g. Maria Santos"
              maxLength={100}
              className="mt-6 w-full rounded-2xl bg-card py-3.5 px-4 text-sm text-foreground placeholder-muted-foreground/60 outline-none ring-1 ring-border focus:ring-2 focus:ring-primary"
              onKeyDown={(e) => e.key === "Enter" && canProceed() && goNext()}
            />
          </div>
        );

      case 4:
        return (
          <div className="w-full px-2">
            <h2 className="text-xl font-bold text-foreground">Where are you based? 📍</h2>
            <p className="mt-1 text-sm text-muted-foreground">City, town, or country — whatever works!</p>
            <div className="relative mt-6">
              <MapPin className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                ref={inputRef}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Cebu City, Philippines"
                maxLength={200}
                className="w-full rounded-2xl bg-card py-3.5 pl-11 pr-4 text-sm text-foreground placeholder-muted-foreground/60 outline-none ring-1 ring-border focus:ring-2 focus:ring-primary"
                onKeyDown={(e) => e.key === "Enter" && goNext()}
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground/70">Optional — you can skip this</p>
          </div>
        );

      case 5:
        return (
          <div className="w-full px-2">
            <h2 className="text-xl font-bold text-foreground">Pick your currency 💰</h2>
            <p className="mt-1 text-sm text-muted-foreground">We'll use this for all your records.</p>
            <div className="mt-6 max-h-[280px] space-y-2 overflow-y-auto pr-1">
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  onClick={() => setCurrency(c.code)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm transition-colors ${
                    currency === c.code
                      ? "bg-primary text-primary-foreground ring-2 ring-primary"
                      : "bg-card text-foreground ring-1 ring-border hover:bg-secondary"
                  }`}
                >
                  <span className="text-lg font-bold w-8">{c.symbol}</span>
                  <span className="font-medium">{c.code}</span>
                  <span className="text-xs opacity-70">— {c.name}</span>
                  {currency === c.code && <Check className="ml-auto h-4 w-4" />}
                </button>
              ))}
            </div>
          </div>
        );

      case 6:
        return (
          <div className="w-full px-2">
            <h2 className="text-xl font-bold text-foreground">Sales categories 🏷️</h2>
            <p className="mt-1 text-sm text-muted-foreground">How do you earn money? Pick or add your own.</p>

            <div className="mt-5 flex flex-wrap gap-2">
              {DEFAULT_SALES_CATEGORIES.map((cat) => {
                const active = salesCategories.some((c) => c.name === cat.name);
                const Icon = getIconComponent(cat.icon);
                return (
                  <button
                    key={cat.name}
                    onClick={() => toggleDefault(salesCategories, setSalesCategories, cat)}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground ring-1 ring-border"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {cat.name}
                  </button>
                );
              })}
            </div>

            {salesCategories.filter((c) => !DEFAULT_SALES_CATEGORIES.some((d) => d.name === c.name)).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {salesCategories
                  .filter((c) => !DEFAULT_SALES_CATEGORIES.some((d) => d.name === c.name))
                  .map((cat, i) => (
                    <span key={cat.name} className="flex items-center gap-1 rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-medium">
                      {cat.name}
                      <button onClick={() => removeCategory(salesCategories, setSalesCategories, salesCategories.findIndex((c) => c.name === cat.name))}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
              </div>
            )}

            <div className="mt-4 flex gap-2">
              <input
                value={newSalesCat}
                onChange={(e) => setNewSalesCat(e.target.value)}
                placeholder="Add custom category"
                maxLength={50}
                className="flex-1 rounded-2xl bg-card py-2.5 px-4 text-sm text-foreground placeholder-muted-foreground/60 outline-none ring-1 ring-border focus:ring-2 focus:ring-primary"
                onKeyDown={(e) => e.key === "Enter" && addCategory(salesCategories, setSalesCategories, newSalesCat, () => setNewSalesCat(""))}
              />
              <Button
                size="icon"
                variant="outline"
                className="rounded-xl shrink-0"
                onClick={() => addCategory(salesCategories, setSalesCategories, newSalesCat, () => setNewSalesCat(""))}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        );

      case 7:
        return (
          <div className="w-full px-2">
            <h2 className="text-xl font-bold text-foreground">Expense categories 📋</h2>
            <p className="mt-1 text-sm text-muted-foreground">What do you spend on? Pick or add your own.</p>

            <div className="mt-5 flex flex-wrap gap-2">
              {DEFAULT_EXPENSE_CATEGORIES.map((cat) => {
                const active = expenseCategories.some((c) => c.name === cat.name);
                const Icon = getIconComponent(cat.icon);
                return (
                  <button
                    key={cat.name}
                    onClick={() => toggleDefault(expenseCategories, setExpenseCategories, cat)}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground ring-1 ring-border"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {cat.name}
                  </button>
                );
              })}
            </div>

            {expenseCategories.filter((c) => !DEFAULT_EXPENSE_CATEGORIES.some((d) => d.name === c.name)).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {expenseCategories
                  .filter((c) => !DEFAULT_EXPENSE_CATEGORIES.some((d) => d.name === c.name))
                  .map((cat) => (
                    <span key={cat.name} className="flex items-center gap-1 rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-medium">
                      {cat.name}
                      <button onClick={() => removeCategory(expenseCategories, setExpenseCategories, expenseCategories.findIndex((c) => c.name === cat.name))}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
              </div>
            )}

            <div className="mt-4 flex gap-2">
              <input
                value={newExpenseCat}
                onChange={(e) => setNewExpenseCat(e.target.value)}
                placeholder="Add custom category"
                maxLength={50}
                className="flex-1 rounded-2xl bg-card py-2.5 px-4 text-sm text-foreground placeholder-muted-foreground/60 outline-none ring-1 ring-border focus:ring-2 focus:ring-primary"
                onKeyDown={(e) => e.key === "Enter" && addCategory(expenseCategories, setExpenseCategories, newExpenseCat, () => setNewExpenseCat(""))}
              />
              <Button
                size="icon"
                variant="outline"
                className="rounded-xl shrink-0"
                onClick={() => addCategory(expenseCategories, setExpenseCategories, newExpenseCat, () => setNewExpenseCat(""))}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        );

      case 8:
        return (
          <div className="w-full px-2">
            <div className="flex items-center gap-3 mb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent">
                <Check className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground">You're all set! 🚀</h2>
            </div>
            <div className="space-y-3 rounded-2xl bg-card p-4 ring-1 ring-border">
              <SummaryRow label="Business" value={businessName} />
              <SummaryRow label="Owner" value={ownerName} />
              {location && <SummaryRow label="Location" value={location} />}
              <SummaryRow label="Currency" value={`${currencyInfo.symbol} ${currencyInfo.code}`} />
              <SummaryRow label="Sales" value={salesCategories.map((c) => c.name).join(", ")} />
              <SummaryRow label="Expenses" value={expenseCategories.map((c) => c.name).join(", ")} />
            </div>
            <p className="mt-4 text-xs text-muted-foreground text-center">
              You can always change these later in Settings.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col bg-background px-6 pb-8">
      {/* Progress */}
      <div className="pt-6 pb-2">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-muted-foreground">Step {step} of {TOTAL_STEPS}</span>
          {step > 1 && (
            <button onClick={goBack} className="flex items-center gap-1 text-xs font-medium text-primary">
              <ArrowLeft className="h-3 w-3" /> Back
            </button>
          )}
        </div>
        <Progress value={(step / TOTAL_STEPS) * 100} className="h-2" />
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-center py-6 overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="w-full"
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* CTA */}
      <div className="mt-auto">
        {step < TOTAL_STEPS ? (
          <Button
            onClick={goNext}
            disabled={!canProceed()}
            className="w-full rounded-2xl bg-gradient-to-r from-primary to-primary-container py-6 text-sm font-bold shadow-lg shadow-primary/20"
          >
            {step === 1 ? "Let's set up your business" : "Continue"}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={handleFinish}
            disabled={saving}
            className="w-full rounded-2xl bg-gradient-to-r from-primary to-primary-container py-6 text-sm font-bold shadow-lg shadow-primary/20"
          >
            {saving ? "Setting up..." : "Finish Setup ✨"}
          </Button>
        )}

        {step >= 4 && step < TOTAL_STEPS && (
          <button onClick={goNext} className="mt-3 w-full text-center text-xs font-medium text-muted-foreground">
            Skip for now
          </button>
        )}
      </div>
    </div>
  );
};

const SummaryRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-start justify-between gap-4">
    <span className="text-xs font-medium text-muted-foreground shrink-0">{label}</span>
    <span className="text-xs font-semibold text-foreground text-right">{value}</span>
  </div>
);

export default OnboardingFlow;
