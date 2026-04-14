import bizfriendLogo from "@/assets/bizfriend-logo.png";
import { useAuth } from "@/contexts/AuthContext";

const AppHeader = () => {
  const { profile } = useAuth();
  const initials = profile?.display_name
    ? profile.display_name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "U";

  return (
    <header className="flex items-center justify-between px-5 py-4">
      <div className="flex items-center gap-2.5">
        <img src={bizfriendLogo} alt="BizFriend" className="h-8 w-8 rounded-lg" />
        <span className="text-lg font-extrabold text-primary">BizFriend</span>
      </div>
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-container">
        <span className="text-xs font-bold text-primary-foreground">{initials}</span>
      </div>
    </header>
  );
};

export default AppHeader;
