import { Sparkles, Shield } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect } from "react";

interface SavingScreenProps {
  onComplete: () => void;
}

const SavingScreen = ({ onComplete }: SavingScreenProps) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background px-8"
    >
      {/* Icon */}
      <motion.div
        animate={{ rotate: [0, 5, -5, 0] }}
        transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
        className="mb-8 flex h-28 w-28 items-center justify-center rounded-3xl bg-secondary shadow-sm"
      >
        <Sparkles className="h-12 w-12 text-primary" />
      </motion.div>

      <h2 className="font-serif text-2xl text-foreground">Saving transaction...</h2>
      <p className="mt-3 text-center text-sm text-muted-foreground">
        Syncing with your vault and generating sovereign insights.
      </p>

      {/* Progress Bar */}
      <div className="mt-8 h-2 w-full max-w-xs overflow-hidden rounded-full bg-secondary">
        <motion.div
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 2.8, ease: "easeInOut" }}
          className="h-full rounded-full bg-primary"
        />
      </div>

      {/* Encryption Badge */}
      <div className="mt-16 flex items-center gap-2 text-muted-foreground">
        <Shield className="h-4 w-4" />
        <span className="text-[10px] font-semibold uppercase tracking-widest">
          End-to-End Encryption Active
        </span>
      </div>
    </motion.div>
  );
};

export default SavingScreen;
