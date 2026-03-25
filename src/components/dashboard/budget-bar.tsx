"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CATEGORY_CONFIG } from "@/lib/categories";
import { formatCurrency } from "@/lib/analytics";
import type { Budget } from "@/types";

interface BudgetBarProps {
  budgets: Budget[];
}

export function BudgetBar({ budgets }: BudgetBarProps) {
  if (budgets.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Budget Tracking</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-[200px] text-muted-foreground">
          No budgets configured
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Budget Tracking</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {budgets.map((budget) => {
          const pct = budget.limit > 0 ? (budget.spent / budget.limit) * 100 : 0;
          const config = CATEGORY_CONFIG[budget.category];
          const overBudget = pct > 100;

          return (
            <div key={budget.category} className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="flex items-center gap-1.5">
                  <span>{config.icon}</span>
                  <span className="font-medium">{config.label}</span>
                </span>
                <span className={overBudget ? "text-destructive font-medium" : "text-muted-foreground"}>
                  {formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}
                </span>
              </div>
              <Progress
                value={Math.min(pct, 100)}
                className={`h-2 ${overBudget ? "[&>div]:bg-destructive" : ""}`}
              />
              {overBudget && (
                <p className="text-xs text-destructive">
                  Over budget by {formatCurrency(budget.spent - budget.limit)}
                </p>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
