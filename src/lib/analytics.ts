import {
  format,
  parseISO,
  startOfMonth,
  subMonths,
  isWithinInterval,
  endOfMonth,
} from "date-fns";
import type { Expense, Category, MonthlySpending, Budget } from "@/types";
import { ALL_CATEGORIES } from "./categories";

export function getMonthlySpending(expenses: Expense[]): MonthlySpending[] {
  const monthMap = new Map<string, MonthlySpending>();

  for (const expense of expenses) {
    const month = format(parseISO(expense.date), "yyyy-MM");
    if (!monthMap.has(month)) {
      const byCategory = {} as Record<Category, number>;
      for (const cat of ALL_CATEGORIES) byCategory[cat] = 0;
      monthMap.set(month, { month, total: 0, byCategory });
    }
    const entry = monthMap.get(month)!;
    entry.total += expense.total;
    entry.byCategory[expense.category] += expense.total;
  }

  return Array.from(monthMap.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  );
}

export function getCategoryTotals(
  expenses: Expense[]
): { name: string; value: number; category: Category }[] {
  const totals = new Map<Category, number>();
  for (const expense of expenses) {
    totals.set(
      expense.category,
      (totals.get(expense.category) || 0) + expense.total
    );
  }
  return Array.from(totals.entries())
    .map(([category, value]) => ({ name: category, value, category }))
    .sort((a, b) => b.value - a.value);
}

export function getCurrentMonthExpenses(expenses: Expense[]): Expense[] {
  const now = new Date();
  const start = startOfMonth(now);
  const end = endOfMonth(now);
  return expenses.filter((e) =>
    isWithinInterval(parseISO(e.date), { start, end })
  );
}

export function getLastNMonthsExpenses(
  expenses: Expense[],
  n: number
): Expense[] {
  const now = new Date();
  const start = startOfMonth(subMonths(now, n - 1));
  const end = endOfMonth(now);
  return expenses.filter((e) =>
    isWithinInterval(parseISO(e.date), { start, end })
  );
}

export function calculateBudgets(
  expenses: Expense[],
  budgetLimits: Record<Category, number>
): Budget[] {
  const currentMonth = getCurrentMonthExpenses(expenses);
  return ALL_CATEGORIES.map((category) => ({
    category,
    limit: budgetLimits[category] || 0,
    spent: currentMonth
      .filter((e) => e.category === category)
      .reduce((sum, e) => sum + e.total, 0),
  })).filter((b) => b.limit > 0);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function getSpendingByDay(
  expenses: Expense[]
): { date: string; amount: number }[] {
  const dayMap = new Map<string, number>();
  for (const expense of expenses) {
    const day = expense.date;
    dayMap.set(day, (dayMap.get(day) || 0) + expense.total);
  }
  return Array.from(dayMap.entries())
    .map(([date, amount]) => ({ date, amount }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
