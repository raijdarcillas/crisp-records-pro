import { Bell } from "lucide-react";
import bizfriendLogo from "@/assets/bizfriend-logo.png";

interface AppHeaderProps {
  onMenuClick?: () => void;
}

const AppHeader = ({ onMenuClick }: AppHeaderProps) => {
  return (
    <header className="flex items-center justify-between px-5 py-4">
      <div className="flex items-center gap-2.5">
        <img src={bizfriendLogo} alt="BizFriend" className="h-8 w-8 rounded-lg" />
        <span className="text-lg font-extrabold text-primary">BizFriend</span>
      </div>
      <div className="flex items-center gap-3">
        <button className="relative flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-muted-foreground">
          <Bell className="h-5 w-5" />
        </button>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-container">
          <span className="text-xs font-bold text-primary-foreground">BA</span>
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
