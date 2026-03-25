"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ScanLine, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MonthlyOverview } from "@/components/dashboard/monthly-overview";
import { CategoryBreakdown } from "@/components/dashboard/category-breakdown";
import { SpendingTrend } from "@/components/dashboard/spending-trend";
import { BudgetBar } from "@/components/dashboard/budget-bar";
import { RecentExpenses } from "@/components/dashboard/recent-expenses";
import { PredictionCard } from "@/components/dashboard/prediction-card";
import { getExpenses, getBudgets } from "@/lib/store";
import { calculateBudgets, getCurrentMonthExpenses } from "@/lib/analytics";
import type { Expense } from "@/types";

export default function DashboardPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    setExpenses(getExpenses());
  }, []);

  const budgets = calculateBudgets(expenses, getBudgets());
  const currentMonth = getCurrentMonthExpenses(expenses);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            Your spending at a glance
          </p>
        </div>
        <Link href="/scan">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            <ScanLine className="h-4 w-4 mr-2" />
            Scan Receipt
          </Button>
        </Link>
      </div>

      <MonthlyOverview expenses={expenses} />

      <div className="grid md:grid-cols-2 gap-6">
        <CategoryBreakdown expenses={currentMonth} />
        <SpendingTrend expenses={expenses} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <BudgetBar budgets={budgets} />
        <PredictionCard expenses={expenses} />
      </div>

      <RecentExpenses expenses={expenses} />
    </div>
  );
}
