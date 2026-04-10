import { useState } from "react";
import { Plus, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Category,
  AVAILABLE_ICONS,
  getIconComponent,
} from "@/lib/categories";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface OnboardingCategoryStepProps {
  title: string;
  emoji: string;
  subtitle: string;
  defaults: Category[];
  selected: Category[];
  onChange: (cats: Category[]) => void;
  minRequired?: number;
}

const OnboardingCategoryStep = ({
  title,
  emoji,
  subtitle,
  defaults,
  selected,
  onChange,
  minRequired = 1,
}: OnboardingCategoryStepProps) => {
  const [newName, setNewName] = useState("");
  const [iconPickerTarget, setIconPickerTarget] = useState<string | null>(null);

  const isSelected = (name: string) =>
    selected.some((c) => c.name.toLowerCase() === name.toLowerCase());

  const toggleCategory = (cat: Category) => {
    if (isSelected(cat.name)) {
      onChange(selected.filter((c) => c.name.toLowerCase() !== cat.name.toLowerCase()));
    } else {
      onChange([...selected, cat]);
    }
  };

  const addCustom = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    if (isSelected(trimmed) || defaults.some((d) => d.name.toLowerCase() === trimmed.toLowerCase())) return;
    onChange([...selected, { name: trimmed, icon: "tag" }]);
    setNewName("");
  };

  const removeCustom = (name: string) => {
    onChange(selected.filter((c) => c.name !== name));
  };

  const changeIcon = (categoryName: string, iconId: string) => {
    onChange(
      selected.map((c) =>
        c.name === categoryName ? { ...c, icon: iconId } : c
      )
    );
    // Also update defaults display if toggled on — but defaults are static,
    // so we only change the selected list which is what gets saved.
    setIconPickerTarget(null);
  };

  const customCategories = selected.filter(
    (c) => !defaults.some((d) => d.name.toLowerCase() === c.name.toLowerCase())
  );

  return (
    <div className="w-full px-2">
      <h2 className="text-xl font-bold text-foreground">
        {title} {emoji}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>

      {/* Suggested defaults */}
      <p className="mt-5 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        Suggestions
      </p>
      <div className="flex flex-wrap gap-2">
        {defaults.map((cat) => {
          const active = isSelected(cat.name);
          const Icon = getIconComponent(
            active
              ? selected.find((c) => c.name === cat.name)?.icon ?? cat.icon
              : cat.icon
          );
          return (
            <button
              key={cat.name}
              onClick={() => toggleCategory(cat)}
              className={`group flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-secondary text-secondary-foreground ring-1 ring-border hover:ring-primary/40"
              }`}
            >
              {active && <Check className="h-3 w-3 shrink-0" />}
              <Icon className="h-3.5 w-3.5 shrink-0" />
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Selected & custom categories with icon picker */}
      {selected.length > 0 && (
        <>
          <p className="mt-5 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Your categories
          </p>
          <div className="space-y-1.5">
            {selected.map((cat) => {
              const Icon = getIconComponent(cat.icon);
              const isCustom = !defaults.some(
                (d) => d.name.toLowerCase() === cat.name.toLowerCase()
              );
              return (
                <div
                  key={cat.name}
                  className="flex items-center gap-2 rounded-xl bg-card px-3 py-2 ring-1 ring-border"
                >
                  {/* Icon picker trigger */}
                  <Popover
                    open={iconPickerTarget === cat.name}
                    onOpenChange={(open) =>
                      setIconPickerTarget(open ? cat.name : null)
                    }
                  >
                    <PopoverTrigger asChild>
                      <button
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent hover:bg-accent/80 transition-colors"
                        title="Change icon"
                      >
                        <Icon className="h-3.5 w-3.5 text-primary" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-64 p-2"
                      side="top"
                      align="start"
                    >
                      <p className="text-xs font-medium text-muted-foreground mb-2 px-1">
                        Pick an icon
                      </p>
                      <div className="grid grid-cols-7 gap-1">
                        {AVAILABLE_ICONS.map((ic) => {
                          const Ic = ic.icon;
                          const isCurrent = cat.icon === ic.id;
                          return (
                            <button
                              key={ic.id}
                              onClick={() => changeIcon(cat.name, ic.id)}
                              title={ic.label}
                              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                                isCurrent
                                  ? "bg-primary text-primary-foreground"
                                  : "hover:bg-accent text-foreground"
                              }`}
                            >
                              <Ic className="h-4 w-4" />
                            </button>
                          );
                        })}
                      </div>
                    </PopoverContent>
                  </Popover>

                  <span className="text-sm font-medium text-foreground flex-1">
                    {cat.name}
                  </span>

                  <button
                    onClick={() =>
                      isCustom
                        ? removeCustom(cat.name)
                        : toggleCategory(cat)
                    }
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Add custom */}
      <div className="mt-4 flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Add custom category"
          maxLength={50}
          className="flex-1 rounded-2xl bg-card py-2.5 px-4 text-sm text-foreground placeholder-muted-foreground/60 outline-none ring-1 ring-border focus:ring-2 focus:ring-primary"
          onKeyDown={(e) => e.key === "Enter" && addCustom()}
        />
        <Button
          size="icon"
          variant="outline"
          className="rounded-xl shrink-0"
          onClick={addCustom}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Validation hint */}
      {selected.length < minRequired && (
        <p className="mt-3 text-xs text-destructive font-medium">
          Please select at least {minRequired} category to continue.
        </p>
      )}
    </div>
  );
};

export default OnboardingCategoryStep;
