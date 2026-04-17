import { Shield, Sparkles, Lightbulb, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import bizfriendLogo from "@/assets/bizfriend-logo.png";

interface SavingScreenProps {
  onComplete: () => void;
}

const SavingScreen = ({ onComplete }: SavingScreenProps) => {
  const [step, setStep] = useState<"verification" | "encrypting">("verification");

  useEffect(() => {
    const t1 = setTimeout(() => setStep("encrypting"), 400);
    const t2 = setTimeout(onComplete, 900);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onComplete]);

  useEffect(() => {
    // Animate progress bar duration matches total time below
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col bg-background px-6"
    >
      {/* Header */}
      <div className="flex items-center gap-2.5 py-4">
        <img src={bizfriendLogo} alt="BizFriend" className="h-7 w-7 rounded-lg" />
        <span className="text-base font-extrabold text-primary">BizFriend</span>
      </div>

      {/* Main Icon */}
      <div className="flex flex-1 flex-col items-center justify-center -mt-16">
        <div className="relative mb-10">
          <div className="absolute -inset-6 rounded-[2rem] bg-primary/5 -rotate-6" />
          <div className="absolute -inset-3 rounded-[2rem] bg-primary/10 rotate-3" />
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
            className="relative flex h-28 w-28 items-center justify-center rounded-[2rem] bg-gradient-to-br from-primary to-primary-container shadow-xl shadow-primary/20"
          >
            <RefreshCw className="h-12 w-12 text-primary-foreground" />
          </motion.div>
        </div>

        <h2 className="text-3xl font-extrabold text-foreground">Saving transaction…</h2>
        <div className="mt-3 flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
          <p className="text-sm text-muted-foreground">Syncing with your secure vault</p>
        </div>

        {/* Progress */}
        <div className="mt-8 w-full max-w-xs">
          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 0.85, ease: "easeInOut" }}
              className="h-full rounded-full bg-gradient-to-r from-primary to-primary-container"
            />
          </div>
          <div className="mt-3 flex justify-between">
            <span className={`text-xs font-semibold uppercase tracking-widest ${step === "verification" ? "text-primary" : "text-muted-foreground"}`}>
              Verification
            </span>
            <span className={`text-xs font-bold uppercase tracking-widest ${step === "encrypting" ? "text-primary" : "text-muted-foreground"}`}>
              Encrypting Data
            </span>
          </div>
        </div>

        {/* Did You Know Card */}
        <div className="mt-10 w-full max-w-sm rounded-3xl bg-card p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-secondary">
              <Lightbulb className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Did you know?</p>
              <p className="mt-1 text-sm text-foreground leading-relaxed">
                Organizing your expenses into the <span className="font-bold text-primary">Vault</span> can save you up to 12 hours during tax season. BizFriend automates categorization so you don't have to.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Cards */}
        <div className="mt-4 grid w-full max-w-sm grid-cols-2 gap-3">
          <div className="rounded-3xl bg-card p-5">
            <Shield className="h-8 w-8 text-primary" />
            <p className="mt-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Security</p>
            <p className="mt-1 text-sm font-bold text-foreground">AES-256 Encryption active</p>
          </div>
          <div className="rounded-3xl bg-card p-5">
            <Sparkles className="h-8 w-8 text-primary" />
            <p className="mt-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Magic</p>
            <p className="mt-1 text-sm font-bold text-foreground">AI is learning your patterns</p>
          </div>
        </div>
      </div>

      {/* Privacy footer */}
      <p className="py-6 text-center text-xs italic text-muted-foreground">
        Your privacy is our priority. We never share your financial data with third-party advertisers.
      </p>
    </motion.div>
  );
};

export default SavingScreen;
