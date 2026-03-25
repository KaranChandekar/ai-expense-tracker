"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryBadge } from "./category-badge";
import { formatCurrency } from "@/lib/analytics";
import { format, parseISO } from "date-fns";
import type { Expense } from "@/types";
import { motion } from "framer-motion";

interface ExpenseCardProps {
  expense: Expense;
  onDelete: (id: string) => void;
}

export function ExpenseCard({ expense, onDelete }: ExpenseCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium truncate">{expense.merchant}</span>
          <CategoryBadge category={expense.category} />
        </div>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>{format(parseISO(expense.date), "MMM d, yyyy")}</span>
          {expense.items?.length > 0 && (
            <span>
              {expense.items.length} item{expense.items.length > 1 ? "s" : ""}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="font-semibold text-lg">
          {formatCurrency(expense.total)}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(expense.id)}
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}
