import { generateObject } from "ai";
import { geminiFlash } from "@/lib/ai";
import { CategorizationSchema } from "@/lib/schemas";

export async function POST(req: Request) {
  try {
    const { merchant, items } = await req.json();

    const { object } = await generateObject({
      model: geminiFlash,
      schema: CategorizationSchema,
      prompt: `Categorize this expense:
Merchant: ${merchant}
Items: ${items?.map((i: { name: string }) => i.name).join(", ") || "N/A"}

Choose the most appropriate category.`,
    });

    return Response.json(object);
  } catch (error) {
    console.error("Categorize error:", error);
    return Response.json(
      { error: "Failed to categorize" },
      { status: 500 }
    );
  }
}
