import { Menu } from "lucide-react";

interface AppHeaderProps {
  onMenuClick?: () => void;
}

const AppHeader = ({ onMenuClick }: AppHeaderProps) => {
  return (
    <header className="flex items-center justify-between px-5 py-4">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="text-foreground">
          <Menu className="h-6 w-6" />
        </button>
        <h2 className="font-serif text-lg font-bold text-foreground">The Sovereign Ledger</h2>
      </div>
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary">
        <span className="text-xs font-bold text-primary-foreground">BA</span>
      </div>
    </header>
  );
};

export default AppHeader;
