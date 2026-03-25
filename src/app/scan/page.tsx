"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ReceiptScanner } from "@/components/receipt-scanner";
import { ExtractionPreview } from "@/components/extraction-preview";
import { saveExpense, generateId } from "@/lib/store";
import type { ReceiptData } from "@/types";
import { motion } from "framer-motion";

export default function ScanPage() {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedData, setExtractedData] = useState<ReceiptData | null>(null);
  const [ocrProgress, setOcrProgress] = useState<number | undefined>(undefined);

  const handleCapture = async (file: File) => {
    setIsProcessing(true);
    setOcrProgress(undefined);

    try {
      // Try Gemini Vision first
      const formData = new FormData();
      formData.append("receipt", file);

      const res = await fetch("/api/scan", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        // Fallback to Tesseract OCR
        setOcrProgress(0);
        const { extractTextFromImage } = await import("@/lib/ocr");
        const text = await extractTextFromImage(file, setOcrProgress);

        const ocrFormData = new FormData();
        ocrFormData.append("ocrText", text);

        const ocrRes = await fetch("/api/scan", {
          method: "POST",
          body: ocrFormData,
        });

        if (!ocrRes.ok) throw new Error("OCR extraction failed");
        const data = await ocrRes.json();
        setExtractedData(data);
      } else {
        const data = await res.json();
        setExtractedData(data);
      }
    } catch (error) {
      console.error("Scan failed:", error);
      alert("Failed to process receipt. Please try again.");
    } finally {
      setIsProcessing(false);
      setOcrProgress(undefined);
    }
  };

  const handleSave = (data: ReceiptData) => {
    saveExpense({
      id: generateId(),
      user_id: "local",
      merchant: data.merchant.name,
      date: data.date,
      category: data.suggestedCategory,
      items: data.items,
      subtotal: data.subtotal,
      tax: data.tax,
      total: data.total,
      payment_method: data.paymentMethod || null,
      receipt_url: null,
      notes: null,
      created_at: new Date().toISOString(),
    });
    router.push("/expenses");
  };

  const handleDiscard = () => {
    setExtractedData(null);
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold">Scan Receipt</h1>
        <p className="text-muted-foreground text-sm">
          Take a photo or upload a receipt image
        </p>
      </motion.div>

      <ReceiptScanner
        onCapture={handleCapture}
        isProcessing={isProcessing}
        ocrProgress={ocrProgress}
      />

      {extractedData && (
        <ExtractionPreview
          data={extractedData}
          onSave={handleSave}
          onDiscard={handleDiscard}
        />
      )}
    </div>
  );
}
