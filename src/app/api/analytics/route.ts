import { generateObject } from "ai";
import { geminiFlash } from "@/lib/ai";
import { PredictionSchema } from "@/lib/schemas";
import type { Expense } from "@/types";

export async function POST(req: Request) {
  try {
    const { expenses } = (await req.json()) as { expenses: Expense[] };

    if (!expenses || expenses.length < 3) {
      return Response.json(
        {
          error: "Need at least 3 expenses for predictions",
        },
        { status: 400 }
      );
    }

    const summary = expenses.reduce(
      (acc, e) => {
        const month = e.date.substring(0, 7);
        if (!acc[month]) acc[month] = { total: 0, categories: {} as Record<string, number> };
        acc[month].total += e.total;
        acc[month].categories[e.category] =
          (acc[month].categories[e.category] || 0) + e.total;
        return acc;
      },
      {} as Record<string, { total: number; categories: Record<string, number> }>
    );

    const { object: prediction } = await generateObject({
      model: geminiFlash,
      schema: PredictionSchema,
      prompt: `Analyze this spending data and predict next month's spending:

${JSON.stringify(summary, null, 2)}

Consider trends, seasonal patterns, and category distribution.`,
    });

    return Response.json(prediction);
  } catch (error) {
    console.error("Analytics error:", error);
    return Response.json(
      { error: "Failed to generate predictions" },
      { status: 500 }
    );
  }
}
