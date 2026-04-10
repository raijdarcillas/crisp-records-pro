import { BookOpen, TrendingUp, Sparkles, Lock } from "lucide-react";

type Tab = "ledger" | "insight" | "magic" | "vault";

interface BottomNavProps {
  active: Tab;
  onTabChange: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "ledger", label: "LEDGER", icon: BookOpen },
  { id: "insight", label: "INSIGHTS", icon: TrendingUp },
  { id: "magic", label: "MAGIC", icon: Sparkles },
  { id: "vault", label: "VAULT", icon: Lock },
];

const BottomNav = ({ active, onTabChange }: BottomNavProps) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card">
      <div className="mx-auto flex max-w-lg items-center justify-around py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`flex flex-col items-center gap-1 rounded-2xl px-5 py-2.5 text-[10px] font-bold tracking-widest transition-all ${
                isActive
                  ? "bg-gradient-to-r from-primary to-primary-container text-primary-foreground shadow-lg shadow-primary/20"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
