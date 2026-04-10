import { useState, useEffect } from "react";
import { ArrowLeft, Save, User, Building2, MapPin, Phone, Mail, Tag } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { CURRENCIES, getCurrencyInfo } from "@/lib/currency";

interface ProfileScreenProps {
  onClose: () => void;
}

const ProfileScreen = ({ onClose }: ProfileScreenProps) => {
  const { profile, refreshProfile } = useAuth();
  const [saving, setSaving] = useState(false);

  const [businessName, setBusinessName] = useState(profile?.business_name ?? "");
  const [ownerName, setOwnerName] = useState(profile?.owner_name ?? "");
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [location, setLocation] = useState(profile?.location ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [currency, setCurrency] = useState(
    (profile as any)?.currency ?? "PHP"
  );
  const [salesCats, setSalesCats] = useState(
    (profile?.sales_categories ?? ["Sales", "Services", "Products", "Other"]).join(", ")
  );
  const [expenseCats, setExpenseCats] = useState(
    (profile?.expense_categories ?? ["Meals", "Travel", "Supplies", "Other"]).join(", ")
  );

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        business_name: businessName || null,
        owner_name: ownerName || null,
        display_name: displayName || null,
        location: location || null,
        phone: phone || null,
        email: email || null,
        currency,
        sales_categories: salesCats.split(",").map((s) => s.trim()).filter(Boolean),
        expense_categories: expenseCats.split(",").map((s) => s.trim()).filter(Boolean),
      } as any)
      .eq("user_id", profile.user_id);
    setSaving(false);
    if (error) {
      toast.error("Failed to save profile");
      return;
    }
    toast.success("Profile updated!");
    await refreshProfile();
    onClose();
  };

  const currencyInfo = getCurrencyInfo(currency);

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", damping: 30, stiffness: 300 }}
      className="fixed inset-0 z-50 flex flex-col bg-background"
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4">
        <button
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-muted-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-xl font-extrabold text-foreground">Profile Settings</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-32">
        {/* Business Info */}
        <Section title="Business Information">
          <Field icon={Building2} label="Business Name" value={businessName} onChange={setBusinessName} placeholder="Your business name" />
          <Field icon={User} label="Owner Name" value={ownerName} onChange={setOwnerName} placeholder="Owner's full name" />
          <Field icon={User} label="Display Name" value={displayName} onChange={setDisplayName} placeholder="Display name" />
          <Field icon={MapPin} label="Location" value={location} onChange={setLocation} placeholder="City, Country" />
        </Section>

        {/* Contact */}
        <Section title="Contact">
          <Field icon={Mail} label="Email" value={email} onChange={setEmail} placeholder="email@example.com" type="email" />
          <Field icon={Phone} label="Phone" value={phone} onChange={setPhone} placeholder="+63 912 345 6789" type="tel" />
        </Section>

        {/* Currency */}
        <Section title="Currency">
          <div className="rounded-2xl bg-card p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
              Default Currency
            </p>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-xl bg-secondary p-3 text-sm font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} — {c.code} ({c.name})
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-muted-foreground">
              Currently: {currencyInfo.symbol} {currencyInfo.name}
            </p>
          </div>
        </Section>

        {/* Categories */}
        <Section title="Categories">
          <div className="rounded-2xl bg-card p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
              Sales Categories
            </p>
            <div className="flex items-start gap-2">
              <Tag className="mt-3 h-4 w-4 shrink-0 text-primary" />
              <input
                value={salesCats}
                onChange={(e) => setSalesCats(e.target.value)}
                className="flex-1 rounded-xl bg-secondary p-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
                placeholder="Sales, Services, Products"
              />
            </div>
            <p className="mt-1 text-[10px] text-muted-foreground">Separate with commas</p>
          </div>
          <div className="mt-3 rounded-2xl bg-card p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
              Expense Categories
            </p>
            <div className="flex items-start gap-2">
              <Tag className="mt-3 h-4 w-4 shrink-0 text-destructive" />
              <input
                value={expenseCats}
                onChange={(e) => setExpenseCats(e.target.value)}
                className="flex-1 rounded-xl bg-secondary p-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
                placeholder="Meals, Travel, Supplies"
              />
            </div>
            <p className="mt-1 text-[10px] text-muted-foreground">Separate with commas</p>
          </div>
        </Section>
      </div>

      {/* Save button */}
      <div className="fixed bottom-0 left-0 right-0 bg-background px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-primary to-primary-container py-4 text-base font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-transform active:scale-[0.98] disabled:opacity-60"
        >
          <Save className="h-5 w-5" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </motion.div>
  );
};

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
