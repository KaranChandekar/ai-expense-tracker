"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { CategoryBreakdown } from "@/components/dashboard/category-breakdown";
import { SpendingTrend } from "@/components/dashboard/spending-trend";
import { BudgetBar } from "@/components/dashboard/budget-bar";
import { PredictionCard } from "@/components/dashboard/prediction-card";
import { getExpenses, getBudgets } from "@/lib/store";
import {
  getMonthlySpending,
  calculateBudgets,
  formatCurrency,
  getSpendingByDay,
  getCurrentMonthExpenses,
} from "@/lib/analytics";
import { CATEGORY_CONFIG, ALL_CATEGORIES } from "@/lib/categories";
import { format, parseISO } from "date-fns";
import type { Expense, Category } from "@/types";

export default function AnalyticsPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    setExpenses(getExpenses());
  }, []);

  const budgets = calculateBudgets(expenses, getBudgets());
  const currentMonth = getCurrentMonthExpenses(expenses);
  const monthlyData = getMonthlySpending(expenses);
  const dailyData = getSpendingByDay(currentMonth).map((d) => ({
    ...d,
    label: format(parseISO(d.date), "MMM d"),
  }));

  // Category comparison across months
  const latestMonths = monthlyData.slice(-3);
  const categoryComparison = ALL_CATEGORIES.filter((cat) =>
    latestMonths.some((m) => m.byCategory[cat] > 0)
  ).map((cat) => ({
    category: cat,
    label: CATEGORY_CONFIG[cat].label,
    color: CATEGORY_CONFIG[cat].color,
    ...latestMonths.reduce(
      (acc, m) => {
        acc[m.month] = Math.round(m.byCategory[cat] * 100) / 100;
        return acc;
      },
      {} as Record<string, number>
    ),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground text-sm">
          Spending insights and AI predictions
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <SpendingTrend expenses={expenses} />
        <CategoryBreakdown expenses={expenses} />
      </div>

      {/* Daily spending this month */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Daily Spending — {format(new Date(), "MMMM yyyy")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {dailyData.length === 0 ? (
            <div className="flex items-center justify-center h-[250px] text-muted-foreground">
              No expenses this month
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="label"
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                />
                <YAxis
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  formatter={(value) => [
                    formatCurrency(Number(value)),
                    "Spent",
                  ]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                  {dailyData.map((_, i) => (
                    <Cell
                      key={i}
                      fill="hsl(var(--primary))"
                      fillOpacity={0.8}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Category comparison */}
      {categoryComparison.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Category Spending by Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryComparison} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  type="number"
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                  tickFormatter={(v) => `$${v}`}
                />
                <YAxis
                  dataKey="label"
                  type="category"
                  width={100}
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                {latestMonths.map((m, i) => (
                  <Bar
                    key={m.month}
                    dataKey={m.month}
                    name={format(parseISO(`${m.month}-01`), "MMM yy")}
                    fill={`hsl(var(--chart-${i + 1}))`}
                    radius={[0, 4, 4, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <BudgetBar budgets={budgets} />
        <PredictionCard expenses={expenses} />
      </div>
    </div>
  );
}
