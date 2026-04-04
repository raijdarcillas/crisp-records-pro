import { BookOpen, TrendingUp, Sparkles, Archive } from "lucide-react";

type Tab = "ledger" | "insight" | "magic" | "vault";

interface BottomNavProps {
  active: Tab;
  onTabChange: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "ledger", label: "LEDGER", icon: BookOpen },
  { id: "insight", label: "INSIGHT", icon: TrendingUp },
  { id: "magic", label: "MAGIC", icon: Sparkles },
  { id: "vault", label: "VAULT", icon: Archive },
];

const BottomNav = ({ active, onTabChange }: BottomNavProps) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card">
      <div className="mx-auto flex max-w-lg items-center justify-around py-2">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`flex flex-col items-center gap-1 rounded-xl px-4 py-2 text-[10px] font-semibold tracking-widest transition-all ${
                isActive
                  ? "bg-primary text-primary-foreground"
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
