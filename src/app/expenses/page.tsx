"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ScanLine, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExpenseList } from "@/components/expense-list";
import { ExportButton } from "@/components/export-button";
import { getExpenses, deleteExpense } from "@/lib/store";
import { formatCurrency } from "@/lib/analytics";
import type { Expense } from "@/types";

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    setExpenses(getExpenses());
  }, []);

  const handleDelete = (id: string) => {
    deleteExpense(id);
    setExpenses(getExpenses());
  };

  const total = expenses.reduce((sum, e) => sum + e.total, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">All Expenses</h1>
          <p className="text-muted-foreground text-sm">
            {expenses.length} expenses totaling {formatCurrency(total)}
          </p>
        </div>
        <div className="flex gap-2">
          <ExportButton expenses={expenses} />
          <Link href="/scan">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              <ScanLine className="h-4 w-4 mr-2" />
              Add
            </Button>
          </Link>
        </div>
      </div>

      <ExpenseList expenses={expenses} onDelete={handleDelete} />
    </div>
  );
}
