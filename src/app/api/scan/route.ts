import { generateObject } from "ai";
import { geminiFlash } from "@/lib/ai";
import { ReceiptSchema } from "@/lib/schemas";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const image = formData.get("receipt") as File | null;
    const ocrText = formData.get("ocrText") as string | null;

    if (!image && !ocrText) {
      return Response.json(
        { error: "No receipt image or OCR text provided" },
        { status: 400 }
      );
    }

    if (image) {
      const bytes = await image.arrayBuffer();
      const base64 = Buffer.from(bytes).toString("base64");
      const dataUrl = `data:${image.type};base64,${base64}`;

      const { object: receipt } = await generateObject({
        model: geminiFlash,
        schema: ReceiptSchema,
        messages: [
          {
            role: "user" as const,
            content: [
              {
                type: "text" as const,
                text: "Extract all data from this receipt image. Be precise with amounts, dates, and item names. If you cannot read something clearly, make your best guess and lower the confidence score.",
              },
              {
                type: "image" as const,
                image: dataUrl,
              },
            ],
          },
        ],
      });

      return Response.json(receipt);
    } else {
      const { object: receipt } = await generateObject({
        model: geminiFlash,
        schema: ReceiptSchema,
        prompt: `Extract structured receipt data from this OCR text. Be precise with amounts and dates:\n\n${ocrText}`,
      });

      return Response.json(receipt);
    }
  } catch (error) {
    console.error("Scan error:", error);
    return Response.json(
      { error: "Failed to process receipt" },
      { status: 500 }
    );
  }
}
