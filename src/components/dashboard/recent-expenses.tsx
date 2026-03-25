"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { CategoryBadge } from "@/components/category-badge";
import { formatCurrency } from "@/lib/analytics";
import { format, parseISO } from "date-fns";
import type { Expense } from "@/types";

interface RecentExpensesProps {
  expenses: Expense[];
}

export function RecentExpenses({ expenses }: RecentExpensesProps) {
  const recent = [...expenses]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Recent Expenses</CardTitle>
        <Link href="/expenses">
          <Button variant="ghost" size="sm">
            View All <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {recent.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            No expenses yet. Scan a receipt to get started!
          </p>
        ) : (
          <div className="space-y-3">
            {recent.map((expense) => (
              <div
                key={expense.id}
                className="flex items-center justify-between"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {expense.merchant}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-muted-foreground">
                      {format(parseISO(expense.date), "MMM d")}
                    </span>
                    <CategoryBadge category={expense.category} />
                  </div>
                </div>
                <span className="font-semibold ml-3">
                  {formatCurrency(expense.total)}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
