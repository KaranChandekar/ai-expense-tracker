"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingDown, TrendingUp, Receipt } from "lucide-react";
import { formatCurrency, getCurrentMonthExpenses } from "@/lib/analytics";
import { format, subMonths, startOfMonth, endOfMonth, parseISO } from "date-fns";
import type { Expense } from "@/types";
import { motion } from "framer-motion";

interface MonthlyOverviewProps {
  expenses: Expense[];
}

export function MonthlyOverview({ expenses }: MonthlyOverviewProps) {
  const currentMonth = getCurrentMonthExpenses(expenses);
  const currentTotal = currentMonth.reduce((sum, e) => sum + e.total, 0);

  const lastMonthStart = startOfMonth(subMonths(new Date(), 1));
  const lastMonthEnd = endOfMonth(subMonths(new Date(), 1));
  const lastMonth = expenses.filter((e) => {
    const d = parseISO(e.date);
    return d >= lastMonthStart && d <= lastMonthEnd;
  });
  const lastTotal = lastMonth.reduce((sum, e) => sum + e.total, 0);

  const change =
    lastTotal > 0
      ? ((currentTotal - lastTotal) / lastTotal) * 100
      : currentTotal > 0
        ? 100
        : 0;

  const avgPerExpense =
    currentMonth.length > 0 ? currentTotal / currentMonth.length : 0;

  const stats = [
    {
      title: "This Month",
      value: formatCurrency(currentTotal),
      subtitle: format(new Date(), "MMMM yyyy"),
      icon: DollarSign,
      color: "text-blue-600",
    },
    {
      title: "vs Last Month",
      value: `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`,
      subtitle: formatCurrency(lastTotal),
      icon: change >= 0 ? TrendingUp : TrendingDown,
      color: change >= 0 ? "text-red-500" : "text-green-500",
    },
    {
      title: "Transactions",
      value: currentMonth.length.toString(),
      subtitle: "this month",
      icon: Receipt,
      color: "text-purple-600",
    },
    {
      title: "Avg per Expense",
      value: formatCurrency(avgPerExpense),
      subtitle: `${currentMonth.length} expenses`,
      icon: DollarSign,
      color: "text-amber-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
