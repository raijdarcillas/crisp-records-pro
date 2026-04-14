import { useState, useCallback } from "react";
import { TimelineState } from "@/hooks/useTimelineFilter";
import { AnimatePresence } from "framer-motion";
import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import LedgerHome from "@/components/LedgerHome";
import NewEntryScreen from "@/components/NewEntryScreen";
import SavingScreen from "@/components/SavingScreen";
import SuccessScreen from "@/components/SuccessScreen";
import InsightsScreen from "@/components/InsightsScreen";
import ProfileScreen from "@/components/ProfileScreen";
import { Transaction } from "@/hooks/useTransactions";

type Tab = "ledger" | "insight" | "settings";
type Screen = "home" | "new-entry" | "saving" | "success";

const Index = () => {
  const [activeTab, setActiveTab] = useState<Tab>("ledger");
  const [screen, setScreen] = useState<Screen>("home");
  const [entryType, setEntryType] = useState<"sale" | "expense">("sale");
  const [lastAmount, setLastAmount] = useState("0");
  const [lastType, setLastType] = useState<"sale" | "expense">("sale");
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [timeline, setTimeline] = useState<TimelineState>({
    option: "daily",
    customStart: undefined,
    customEnd: undefined,
  });

  const handleMadeSale = useCallback(() => {
    setEditingTransaction(null);
    setEntryType("sale");
    setScreen("new-entry");
  }, []);

  const handleRecordExpense = useCallback(() => {
    setEditingTransaction(null);
    setEntryType("expense");
    setScreen("new-entry");
  }, []);

  const handleEditTransaction = useCallback((t: Transaction) => {
    setEditingTransaction(t);
    setEntryType(t.type as "sale" | "expense");
    setScreen("new-entry");
  }, []);

  const handleSave = useCallback(
    (entry: { type: "sale" | "expense"; amount: string }) => {
      if (editingTransaction) {
        setEditingTransaction(null);
        setScreen("home");
        return;
      }
      setLastAmount(entry.amount);
      setLastType(entry.type);
      setScreen("saving");
    },
    [editingTransaction]
  );

  const handleSavingComplete = useCallback(() => {
    setScreen("success");
  }, []);

  const handleViewLedger = useCallback(() => {
    setScreen("home");
    setActiveTab("ledger");
  }, []);

  const renderTab = () => {
    switch (activeTab) {
      case "ledger":
        return (
          <LedgerHome
            onMadeSale={handleMadeSale}
            onRecordExpense={handleRecordExpense}
            onEditTransaction={handleEditTransaction}
          />
        );
      case "insight":
        return <InsightsScreen timeline={timeline} setTimeline={setTimeline} />;
      case "settings":
        return <ProfileScreen onClose={() => setActiveTab("ledger")} inline />;
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-background">
      {activeTab !== "settings" && <AppHeader onOpenProfile={() => setActiveTab("settings")} />}
      {renderTab()}
      <BottomNav active={activeTab} onTabChange={setActiveTab} />

      <AnimatePresence>
        {screen === "new-entry" && (
          <NewEntryScreen
            defaultType={entryType}
            onClose={() => { setEditingTransaction(null); setScreen("home"); }}
            onSave={handleSave}
            editTransaction={editingTransaction ? {
              id: editingTransaction.id,
              type: editingTransaction.type as "sale" | "expense",
              amount: editingTransaction.amount,
              source: editingTransaction.source,
              payment_method: editingTransaction.payment_method,
              notes: editingTransaction.notes,
            } : undefined}
          />
        )}
        {screen === "saving" && <SavingScreen onComplete={handleSavingComplete} />}
      </AnimatePresence>

      {screen === "success" && (
        <SuccessScreen
          amount={lastAmount}
          type={lastType}
          onViewLedger={handleViewLedger}
        />
      )}
    </div>
  );
};

export default Index;
