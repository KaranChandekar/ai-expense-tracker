"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Brain,
  Loader2,
  TrendingUp,
  TrendingDown,
  Minus,
  Lightbulb,
} from "lucide-react";
import { formatCurrency } from "@/lib/analytics";
import { CATEGORY_CONFIG } from "@/lib/categories";
import type { Expense, SpendingPrediction, Category } from "@/types";
import { motion, AnimatePresence } from "framer-motion";

interface PredictionCardProps {
  expenses: Expense[];
}

export function PredictionCard({ expenses }: PredictionCardProps) {
  const [prediction, setPrediction] = useState<SpendingPrediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getPrediction = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expenses }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to get prediction");
      }
      const data = await res.json();
      setPrediction(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const TrendIcon =
    prediction?.trend === "up"
      ? TrendingUp
      : prediction?.trend === "down"
        ? TrendingDown
        : Minus;

  const trendColor =
    prediction?.trend === "up"
      ? "text-red-500"
      : prediction?.trend === "down"
        ? "text-green-500"
        : "text-yellow-500";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Brain className="h-4 w-4" />
          AI Spending Predictions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait">
          {prediction ? (
            <motion.div
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Next month estimate
                  </p>
                  <p className="text-2xl font-bold">
                    {formatCurrency(prediction.nextMonth)}
                  </p>
                </div>
                <div className={`flex items-center gap-1 ${trendColor}`}>
                  <TrendIcon className="h-5 w-5" />
                  <span className="font-medium">
                    {prediction.percentChange >= 0 ? "+" : ""}
                    {prediction.percentChange.toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="rounded-lg bg-muted/50 p-3 space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">Top Category:</span>
                  <span>
                    {CATEGORY_CONFIG[prediction.topCategory as Category]?.icon}{" "}
                    {CATEGORY_CONFIG[prediction.topCategory as Category]?.label}
                  </span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <Lightbulb className="h-4 w-4 mt-0.5 text-amber-500 shrink-0" />
                  <span className="text-muted-foreground">
                    {prediction.recommendation}
                  </span>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={getPrediction}
                className="w-full"
              >
                Refresh Prediction
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-4 space-y-3"
            >
              {error ? (
                <p className="text-sm text-destructive">{error}</p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  AI will analyze your spending patterns and predict next
                  month&apos;s expenses
                </p>
              )}
              <Button
                onClick={getPrediction}
                disabled={loading || expenses.length < 3}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Brain className="h-4 w-4 mr-2" />
                )}
                {loading ? "Analyzing..." : "Get AI Prediction"}
              </Button>
              {expenses.length < 3 && (
                <p className="text-xs text-muted-foreground">
                  Add at least 3 expenses first
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
