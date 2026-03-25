import type { Expense, Category } from "@/types";

const STORAGE_KEY = "expense-tracker-expenses";
const BUDGET_KEY = "expense-tracker-budgets";

// Default budgets per category
const DEFAULT_BUDGETS: Record<Category, number> = {
  food: 500,
  groceries: 400,
  transport: 200,
  entertainment: 150,
  shopping: 300,
  utilities: 200,
  health: 200,
  education: 100,
  other: 100,
};

export function getExpenses(): Expense[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveExpense(expense: Expense): void {
  const expenses = getExpenses();
  expenses.push(expense);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

export function deleteExpense(id: string): void {
  const expenses = getExpenses().filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

export function updateExpense(id: string, updates: Partial<Expense>): void {
  const expenses = getExpenses().map((e) =>
    e.id === id ? { ...e, ...updates } : e
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

export function getBudgets(): Record<Category, number> {
  if (typeof window === "undefined") return DEFAULT_BUDGETS;
  const data = localStorage.getItem(BUDGET_KEY);
  return data ? JSON.parse(data) : DEFAULT_BUDGETS;
}

export function saveBudgets(budgets: Record<Category, number>): void {
  localStorage.setItem(BUDGET_KEY, JSON.stringify(budgets));
}

export function generateId(): string {
  return crypto.randomUUID();
}
