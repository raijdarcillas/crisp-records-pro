import { useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import LedgerHome from "@/components/LedgerHome";
import NewEntryScreen from "@/components/NewEntryScreen";
import SavingScreen from "@/components/SavingScreen";
import SuccessScreen from "@/components/SuccessScreen";
import InsightsScreen from "@/components/InsightsScreen";
import ProfileScreen from "@/components/ProfileScreen";
import { Sparkles, Lock } from "lucide-react";

type Tab = "ledger" | "insight" | "magic" | "vault";
type Screen = "home" | "new-entry" | "saving" | "success" | "profile";

const PlaceholderTab = ({ title, icon: Icon }: { title: string; icon: React.ElementType }) => (
  <div className="flex flex-1 flex-col items-center justify-center gap-4 pb-28 pt-20">
    <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-secondary">
      <Icon className="h-8 w-8 text-primary" />
    </div>
    <h2 className="text-2xl font-extrabold text-foreground">{title}</h2>
    <p className="text-sm text-muted-foreground">Coming soon</p>
  </div>
);

const Index = () => {
  const [activeTab, setActiveTab] = useState<Tab>("ledger");
  const [screen, setScreen] = useState<Screen>("home");
  const [entryType, setEntryType] = useState<"sale" | "expense">("sale");
  const [lastAmount, setLastAmount] = useState("0");
  const [lastType, setLastType] = useState<"sale" | "expense">("sale");

  const handleMadeSale = useCallback(() => {
    setEntryType("sale");
    setScreen("new-entry");
  }, []);

  const handleRecordExpense = useCallback(() => {
    setEntryType("expense");
    setScreen("new-entry");
  }, []);

  const handleSave = useCallback(
    (entry: { type: "sale" | "expense"; amount: string }) => {
      setLastAmount(entry.amount);
      setLastType(entry.type);
      setScreen("saving");
    },
    []
  );

  const handleSavingComplete = useCallback(() => {
    setScreen("success");
  }, []);

  const handleViewLedger = useCallback(() => {
    setScreen("home");
    setActiveTab("ledger");
  }, []);

  const handleOpenProfile = useCallback(() => {
    setScreen("profile");
  }, []);

  const renderTab = () => {
    switch (activeTab) {
      case "ledger":
        return <LedgerHome onMadeSale={handleMadeSale} onRecordExpense={handleRecordExpense} />;
      case "insight":
        return <InsightsScreen />;
      case "magic":
        return <PlaceholderTab title="Magic" icon={Sparkles} />;
      case "vault":
        return <PlaceholderTab title="Vault" icon={Lock} />;
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-background">
      <AppHeader onOpenProfile={handleOpenProfile} />
      {renderTab()}
      <BottomNav active={activeTab} onTabChange={setActiveTab} />

      <AnimatePresence>
        {screen === "new-entry" && (
          <NewEntryScreen
            defaultType={entryType}
            onClose={() => setScreen("home")}
            onSave={handleSave}
          />
        )}
        {screen === "saving" && <SavingScreen onComplete={handleSavingComplete} />}
        {screen === "profile" && <ProfileScreen onClose={() => setScreen("home")} />}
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
