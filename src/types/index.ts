export type Category =
  | "food"
  | "groceries"
  | "transport"
  | "entertainment"
  | "shopping"
  | "utilities"
  | "health"
  | "education"
  | "other";

export interface ReceiptItem {
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface ReceiptMerchant {
  name: string;
  address?: string;
  phone?: string;
}

export interface ReceiptData {
  merchant: ReceiptMerchant;
  date: string;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod?: "cash" | "credit" | "debit" | "upi" | "other";
  suggestedCategory: Category;
  confidence: number;
}

export interface Expense {
  id: string;
  user_id: string;
  merchant: string;
  date: string;
  category: Category;
  items: ReceiptItem[];
  subtotal: number | null;
  tax: number | null;
  total: number;
  payment_method: string | null;
  receipt_url: string | null;
  notes: string | null;
  created_at: string;
}

export interface Budget {
  category: Category;
  limit: number;
  spent: number;
}

export interface MonthlySpending {
  month: string;
  total: number;
  byCategory: Record<Category, number>;
}

export interface SpendingPrediction {
  nextMonth: number;
  trend: "up" | "down" | "stable";
  percentChange: number;
  topCategory: Category;
  recommendation: string;
}
