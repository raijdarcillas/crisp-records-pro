import {
  Tag, ShoppingBag, Briefcase, Package, MoreHorizontal,
  Utensils, Plane, Truck, Home, Wifi, Zap, Heart, Star,
  DollarSign, CreditCard, Gift, Coffee, Wrench, Scissors,
  BookOpen, Monitor, Smartphone, Shirt, Music, Palette,
  Camera, Leaf, Droplets, Flame, Globe, Users, Award,
  ShoppingCart, Store, Handshake, Lightbulb, Megaphone,
  type LucideIcon,
} from "lucide-react";

export interface Category {
  name: string;
  icon: string;
}

export const AVAILABLE_ICONS: { id: string; icon: LucideIcon; label: string }[] = [
  { id: "tag", icon: Tag, label: "Tag" },
  { id: "shopping-bag", icon: ShoppingBag, label: "Shopping" },
  { id: "briefcase", icon: Briefcase, label: "Business" },
  { id: "package", icon: Package, label: "Package" },
  { id: "more-horizontal", icon: MoreHorizontal, label: "Other" },
  { id: "utensils", icon: Utensils, label: "Food" },
  { id: "plane", icon: Plane, label: "Travel" },
  { id: "truck", icon: Truck, label: "Delivery" },
  { id: "home", icon: Home, label: "Home" },
  { id: "wifi", icon: Wifi, label: "Internet" },
  { id: "zap", icon: Zap, label: "Energy" },
  { id: "heart", icon: Heart, label: "Health" },
  { id: "star", icon: Star, label: "Premium" },
  { id: "dollar-sign", icon: DollarSign, label: "Money" },
  { id: "credit-card", icon: CreditCard, label: "Payment" },
  { id: "gift", icon: Gift, label: "Gift" },
  { id: "coffee", icon: Coffee, label: "Coffee" },
  { id: "wrench", icon: Wrench, label: "Repair" },
  { id: "scissors", icon: Scissors, label: "Salon" },
  { id: "book-open", icon: BookOpen, label: "Education" },
  { id: "monitor", icon: Monitor, label: "Tech" },
  { id: "smartphone", icon: Smartphone, label: "Mobile" },
  { id: "shirt", icon: Shirt, label: "Clothing" },
  { id: "music", icon: Music, label: "Music" },
  { id: "palette", icon: Palette, label: "Art" },
  { id: "camera", icon: Camera, label: "Photo" },
  { id: "leaf", icon: Leaf, label: "Nature" },
  { id: "droplets", icon: Droplets, label: "Water" },
  { id: "flame", icon: Flame, label: "Gas" },
  { id: "globe", icon: Globe, label: "Web" },
  { id: "users", icon: Users, label: "People" },
  { id: "award", icon: Award, label: "Award" },
  { id: "shopping-cart", icon: ShoppingCart, label: "Cart" },
  { id: "store", icon: Store, label: "Store" },
  { id: "handshake", icon: Handshake, label: "Deal" },
  { id: "lightbulb", icon: Lightbulb, label: "Idea" },
  { id: "megaphone", icon: Megaphone, label: "Marketing" },
];

export const getIconComponent = (iconId: string): LucideIcon => {
  return AVAILABLE_ICONS.find((i) => i.id === iconId)?.icon ?? Tag;
};

export const DEFAULT_SALES_CATEGORIES: Category[] = [
  { name: "Sales", icon: "shopping-bag" },
  { name: "Services", icon: "briefcase" },
  { name: "Products", icon: "package" },
  { name: "Other", icon: "more-horizontal" },
];

export const DEFAULT_EXPENSE_CATEGORIES: Category[] = [
  { name: "Meals", icon: "utensils" },
  { name: "Travel", icon: "plane" },
  { name: "Supplies", icon: "package" },
  { name: "Other", icon: "more-horizontal" },
];

export const parseCategories = (raw: any, defaults: Category[]): Category[] => {
  if (!raw || !Array.isArray(raw)) return defaults;
  return raw.map((item: any) => {
    if (typeof item === "string") return { name: item, icon: "tag" };
    return { name: item.name ?? "Unknown", icon: item.icon ?? "tag" };
  });
};
