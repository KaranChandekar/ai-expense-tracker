import { z } from "zod";

export const ReceiptItemSchema = z.object({
  name: z.string().describe("Item name"),
  quantity: z.number().default(1).describe("Quantity purchased"),
  unitPrice: z.number().describe("Price per unit"),
  totalPrice: z.number().describe("Total price for this item"),
});

export const ReceiptSchema = z.object({
  merchant: z.object({
    name: z.string().describe("Store or merchant name"),
    address: z.string().optional().describe("Store address if visible"),
    phone: z.string().optional().describe("Store phone if visible"),
  }),
  date: z.string().describe("Date of purchase in ISO format (YYYY-MM-DD)"),
  items: z.array(ReceiptItemSchema).describe("All line items on the receipt"),
  subtotal: z.number().describe("Subtotal before tax"),
  tax: z.number().describe("Tax amount"),
  total: z.number().describe("Total amount paid"),
  paymentMethod: z
    .enum(["cash", "credit", "debit", "upi", "other"])
    .optional()
    .describe("Payment method if visible"),
  suggestedCategory: z
    .enum([
      "food",
      "groceries",
      "transport",
      "entertainment",
      "shopping",
      "utilities",
      "health",
      "education",
      "other",
    ])
    .describe("Most appropriate expense category"),
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe("Confidence score from 0 to 1 for extraction accuracy"),
});

export const CategorizationSchema = z.object({
  category: z
    .enum([
      "food",
      "groceries",
      "transport",
      "entertainment",
      "shopping",
      "utilities",
      "health",
      "education",
      "other",
    ])
    .describe("The most appropriate category"),
  reasoning: z.string().describe("Brief explanation for the categorization"),
});

export const PredictionSchema = z.object({
  nextMonth: z.number().describe("Predicted spending for next month"),
  trend: z.enum(["up", "down", "stable"]).describe("Overall spending trend"),
  percentChange: z
    .number()
    .describe("Predicted percent change from current month"),
  topCategory: z
    .enum([
      "food",
      "groceries",
      "transport",
      "entertainment",
      "shopping",
      "utilities",
      "health",
      "education",
      "other",
    ])
    .describe("Category likely to have highest spending"),
  recommendation: z
    .string()
    .describe("One actionable budget recommendation"),
});
