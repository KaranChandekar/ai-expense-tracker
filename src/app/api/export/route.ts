import { NextRequest } from "next/server";
import type { Expense } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { expenses, format } = (await req.json()) as {
      expenses: Expense[];
      format: "csv";
    };

    if (format === "csv") {
      const headers = [
        "Date",
        "Merchant",
        "Category",
        "Total",
        "Tax",
        "Payment Method",
        "Items",
        "Notes",
      ];
      const rows = expenses.map((e) => [
        e.date,
        `"${e.merchant}"`,
        e.category,
        e.total.toFixed(2),
        (e.tax || 0).toFixed(2),
        e.payment_method || "",
        `"${e.items?.map((i) => `${i.name} x${i.quantity}`).join("; ") || ""}"`,
        `"${e.notes || ""}"`,
      ]);

      const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join(
        "\n"
      );

      return new Response(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="expenses-${new Date().toISOString().split("T")[0]}.csv"`,
        },
      });
    }

    return Response.json({ error: "Unsupported format" }, { status: 400 });
  } catch (error) {
    console.error("Export error:", error);
    return Response.json({ error: "Failed to export" }, { status: 500 });
  }
}
