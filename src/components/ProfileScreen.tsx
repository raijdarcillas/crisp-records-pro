import { useState } from "react";
import { ArrowLeft, Save, User, Building2, MapPin, Phone, Mail, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { CURRENCIES, getCurrencyInfo } from "@/lib/currency";
import {
  Category,
  DEFAULT_SALES_CATEGORIES,
  DEFAULT_EXPENSE_CATEGORIES,
} from "@/lib/categories";
import CategoryChipEditor from "./CategoryChipEditor";

interface ProfileScreenProps {
  onClose: () => void;
  inline?: boolean;
}

const ProfileScreen = ({ onClose, inline }: ProfileScreenProps) => {
  const { profile, refreshProfile, signOut } = useAuth();
  const [saving, setSaving] = useState(false);

  const [businessName, setBusinessName] = useState(profile?.business_name ?? "");
  const [ownerName, setOwnerName] = useState(profile?.owner_name ?? "");
  const [location, setLocation] = useState(profile?.location ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [currency, setCurrency] = useState(profile?.currency ?? "PHP");
  const [salesCats, setSalesCats] = useState<Category[]>(
    profile?.sales_categories ?? DEFAULT_SALES_CATEGORIES
  );
  const [expenseCats, setExpenseCats] = useState<Category[]>(
    profile?.expense_categories ?? DEFAULT_EXPENSE_CATEGORIES
  );

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        business_name: businessName || null,
        owner_name: ownerName || null,
        display_name: ownerName || null,
        location: location || null,
        phone: phone || null,
        email: email || null,
        currency,
        sales_categories: salesCats,
        expense_categories: expenseCats,
      } as any)
      .eq("user_id", profile.user_id);
    setSaving(false);
    if (error) {
      toast.error("Failed to save profile");
      return;
    }
    toast.success("Profile updated!");
    await refreshProfile();
    if (!inline) onClose();
  };

  const currencyInfo = getCurrencyInfo(currency);

  const content = (
    <>
      <div className="flex items-center gap-3 px-5 py-4">
        {!inline && (
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-muted-foreground"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        )}
        <h1 className="text-xl font-extrabold text-foreground">Profile Settings</h1>
      </div>

      <div className={`flex-1 overflow-y-auto px-5 ${inline ? "pb-40" : "pb-32"}`}>
        <Section title="Business Information">
          <Field icon={Building2} label="Business Name" value={businessName} onChange={setBusinessName} placeholder="Your business name" />
          <Field icon={User} label="Owner Name" value={ownerName} onChange={setOwnerName} placeholder="Owner's full name" />
          <Field icon={MapPin} label="Location" value={location} onChange={setLocation} placeholder="City, Country" />
        </Section>

        <Section title="Contact">
          <Field icon={Mail} label="Email" value={email} onChange={setEmail} placeholder="email@example.com" type="email" />
          <Field icon={Phone} label="Phone" value={phone} onChange={setPhone} placeholder="+63 912 345 6789" type="tel" />
        </Section>

        <Section title="Currency">
          <div className="rounded-2xl bg-card p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
              Default Currency
            </p>
            <div className="relative">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full rounded-xl bg-secondary p-3 pr-10 text-sm font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary appearance-none"
              >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} — {c.code} ({c.name})
                </option>
              ))}
            </select>
              <svg className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Currently: {currencyInfo.symbol} {currencyInfo.name}
            </p>
          </div>
        </Section>

        <Section title="Sales Categories">
          <CategoryChipEditor
            categories={salesCats}
            onChange={setSalesCats}
            accentColor="text-primary"
          />
        </Section>

        <Section title="Expense Categories">
          <CategoryChipEditor
            categories={expenseCats}
            onChange={setExpenseCats}
            accentColor="text-destructive"
          />
        </Section>

        <Section title="Account">
          <button
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-2xl bg-card p-4 text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span className="text-sm font-semibold">Sign Out</span>
          </button>
        </Section>
      </div>

      <div className={`fixed ${inline ? "bottom-16" : "bottom-0"} left-0 right-0 bg-background px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3`}>
        <div className="mx-auto max-w-sm">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-primary to-primary-container py-4 text-base font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            <Save className="h-5 w-5" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </>
  );

  if (inline) {
    return <div className="flex flex-col min-h-screen bg-background">{content}</div>;
  }

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", damping: 30, stiffness: 300 }}
      className="fixed inset-0 z-50 flex flex-col bg-background"
    >
      {content}
    </motion.div>
  );
};

/* ── Shared sub-components ── */

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mt-6">
    <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">{title}</p>
    <div className="space-y-3">{children}</div>
  </div>
);

const Field = ({
  icon: Icon,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  type?: string;
}) => (
  <div className="rounded-2xl bg-card p-4">
    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">{label}</p>
    <div className="flex items-center gap-3">
      <Icon className="h-4 w-4 shrink-0 text-primary" />
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent text-sm font-semibold text-foreground placeholder-muted-foreground/50 outline-none"
      />
    </div>
  </div>
);

export default ProfileScreen;
