import { useState } from "react";
import { ArrowLeft, Save, User, Building2, MapPin, Phone, Mail, Plus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { CURRENCIES, getCurrencyInfo } from "@/lib/currency";
import {
  Category,
  AVAILABLE_ICONS,
  getIconComponent,
  DEFAULT_SALES_CATEGORIES,
  DEFAULT_EXPENSE_CATEGORIES,
} from "@/lib/categories";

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
        display_name: displayName || null,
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
        <Section title="Business Information">
          <Field icon={Building2} label="Business Name" value={businessName} onChange={setBusinessName} placeholder="Your business name" />
          <Field icon={User} label="Owner Name" value={ownerName} onChange={setOwnerName} placeholder="Owner's full name" />
          <Field icon={User} label="Display Name" value={displayName} onChange={setDisplayName} placeholder="Display name" />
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
      </div>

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

/* ── Category Chip Editor ── */

const CategoryChipEditor = ({
  categories,
  onChange,
  accentColor,
}: {
  categories: Category[];
  onChange: (cats: Category[]) => void;
  accentColor: string;
}) => {
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("tag");
  const [editingIdx, setEditingIdx] = useState<number | null>(null);

  const handleAdd = () => {
    if (!newName.trim()) return;
    onChange([...categories, { name: newName.trim(), icon: newIcon }]);
    setNewName("");
    setNewIcon("tag");
    setAdding(false);
  };

  const handleRemove = (idx: number) => {
    onChange(categories.filter((_, i) => i !== idx));
  };

  const handleUpdateIcon = (idx: number, iconId: string) => {
    const updated = [...categories];
    updated[idx] = { ...updated[idx], icon: iconId };
    onChange(updated);
    setEditingIdx(null);
  };

  return (
    <div className="rounded-2xl bg-card p-4">
      <div className="flex flex-wrap gap-2">
        {categories.map((cat, idx) => {
          const IconComp = getIconComponent(cat.icon);
          return (
            <div key={idx} className="relative group">
              <button
                onClick={() => setEditingIdx(editingIdx === idx ? null : idx)}
                className="flex items-center gap-2 rounded-xl bg-secondary py-2.5 px-3.5 text-xs font-semibold text-foreground transition-all hover:shadow-md"
              >
                <IconComp className={`h-4 w-4 ${accentColor}`} />
                {cat.name}
              </button>
              <button
                onClick={() => handleRemove(idx)}
                className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3" />
              </button>

              {/* Icon picker popover */}
              <AnimatePresence>
                {editingIdx === idx && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="absolute top-full left-0 z-10 mt-2 w-64 rounded-2xl bg-card p-3 shadow-xl border border-border"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
                      Choose Icon
                    </p>
                    <div className="grid grid-cols-6 gap-1.5 max-h-40 overflow-y-auto">
                      {AVAILABLE_ICONS.map(({ id, icon: Ic }) => (
                        <button
                          key={id}
                          onClick={() => handleUpdateIcon(idx, id)}
                          className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all ${
                            cat.icon === id
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary text-muted-foreground hover:bg-muted"
                          }`}
                        >
                          <Ic className="h-4 w-4" />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}

        {/* Add button / inline form */}
        {adding ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const iconIdx = AVAILABLE_ICONS.findIndex((i) => i.id === newIcon);
                const nextIdx = (iconIdx + 1) % AVAILABLE_ICONS.length;
                setNewIcon(AVAILABLE_ICONS[nextIdx].id);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-muted-foreground"
            >
              {(() => { const Ic = getIconComponent(newIcon); return <Ic className="h-4 w-4" />; })()}
            </button>
            <input
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              placeholder="Name"
              className="w-24 rounded-xl bg-secondary px-3 py-2 text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary"
            />
            <button onClick={handleAdd} className="rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground">
              Add
            </button>
            <button onClick={() => setAdding(false)} className="text-xs text-muted-foreground">
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-1.5 rounded-xl border-2 border-dashed border-border py-2.5 px-3.5 text-xs font-semibold text-muted-foreground transition-all hover:border-primary hover:text-primary"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        )}
      </div>
    </div>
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
