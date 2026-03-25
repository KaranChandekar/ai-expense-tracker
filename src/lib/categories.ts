import type { Category } from "@/types";

export const CATEGORY_CONFIG: Record<
  Category,
  { label: string; color: string; bgColor: string; icon: string }
> = {
  food: {
    label: "Food & Dining",
    color: "#FF6B6B",
    bgColor: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    icon: "🍔",
  },
  groceries: {
    label: "Groceries",
    color: "#4ECDC4",
    bgColor: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400",
    icon: "🛒",
  },
  transport: {
    label: "Transport",
    color: "#45B7D1",
    bgColor: "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-400",
    icon: "🚗",
  },
  entertainment: {
    label: "Entertainment",
    color: "#96CEB4",
    bgColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
    icon: "🎬",
  },
  shopping: {
    label: "Shopping",
    color: "#FFEAA7",
    bgColor: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
    icon: "🛍️",
  },
  utilities: {
    label: "Utilities",
    color: "#DDA0DD",
    bgColor: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    icon: "💡",
  },
  health: {
    label: "Health",
    color: "#98D8C8",
    bgColor: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    icon: "🏥",
  },
  education: {
    label: "Education",
    color: "#F7DC6F",
    bgColor: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    icon: "📚",
  },
  other: {
    label: "Other",
    color: "#AEB6BF",
    bgColor: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    icon: "📋",
  },
};

export const ALL_CATEGORIES = Object.keys(CATEGORY_CONFIG) as Category[];
