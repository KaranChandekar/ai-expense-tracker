---
name: ai-expense-tracker
description: "Build an AI expense tracker that scans receipt photos, extracts data, auto-categorizes expenses, and predicts spending trends. Use this skill whenever the user wants to work on the expense tracker project, mentions receipt scanning, OCR, expense categorization, budget tracking, spending trends, Tesseract.js, Gemini vision, or wants to build/extend/debug any part of this application. Also trigger when the user mentions receipt photo, expense dashboard, budget predictions, or financial tracking in the context of this project."
---

# AI Expense Tracker with Receipt Intelligence

## What You're Building

A Next.js application where users snap a photo of any receipt and the AI extracts merchant, items, prices, tax, and date. It automatically categorizes expenses, detects spending patterns, and generates budget recommendations. Full dashboard with trends, predictions, and exportable reports.

## Architecture Overview

```
app/
├── layout.tsx
├── page.tsx                      # Dashboard overview
├── scan/page.tsx                # Camera / upload receipt
├── expenses/page.tsx            # All expenses list
├── analytics/page.tsx           # Trends and predictions
├── api/
│   ├── scan/route.ts            # Receipt OCR + AI extraction
│   ├── categorize/route.ts      # AI categorization
│   ├── analytics/route.ts       # Spending analysis
│   └── export/route.ts          # CSV/PDF export
├── components/
│   ├── receipt-scanner.tsx       # Camera capture or file upload
│   ├── extraction-preview.tsx   # Verify extracted data
│   ├── expense-list.tsx         # Filterable expense table
│   ├── expense-card.tsx         # Individual expense entry
│   ├── category-badge.tsx       # Color-coded category tag
│   ├── dashboard/
│   │   ├── monthly-overview.tsx # Monthly spending summary
│   │   ├── category-breakdown.tsx # Pie/donut chart
│   │   ├── spending-trend.tsx   # Line chart over time
│   │   ├── budget-bar.tsx       # Budget vs actual per category
│   │   └── prediction-card.tsx  # AI spending predictions
│   └── export-button.tsx
├── lib/
│   ├── ai.ts                   # AI SDK config
│   ├── schemas.ts              # Zod schemas for receipts
│   ├── ocr.ts                  # Tesseract.js setup
│   ├── categories.ts           # Category definitions + colors
│   ├── analytics.ts            # Trend calculation helpers
│   └── supabase.ts
└── types/
    └── index.ts
```

## Tech Stack & Setup

```bash
npx create-next-app@latest expense-tracker --typescript --tailwind --eslint --app
cd expense-tracker

# Core AI
npm install ai @ai-sdk/google zod

# OCR (browser-side)
npm install tesseract.js                    # Free OCR engine

# Database
npm install @supabase/supabase-js @supabase/ssr

# Charts
npm install recharts

# Date handling
npm install date-fns

# Export
npm install jspdf papaparse

# UI
npm install framer-motion lucide-react
npx shadcn@latest init
npx shadcn@latest add button card tabs badge input select dialog table calendar
```

### Environment Variables

```env
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_key    # Gemini Vision for receipt analysis
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
```

## Core Implementation Strategy

### 1. Receipt Scanning (Two Approaches)

**Approach A — Gemini Vision (recommended, more accurate):**
Send the receipt image directly to Gemini's multimodal API. It can read receipts in any language, handle blurry photos, and extract structured data.

```typescript
// app/api/scan/route.ts
import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { ReceiptSchema } from "@/lib/schemas";

export async function POST(req: Request) {
  const formData = await req.formData();
  const image = formData.get("receipt") as File;
  const bytes = await image.arrayBuffer();
  const base64 = Buffer.from(bytes).toString("base64");

  const { object: receipt } = await generateObject({
    model: google("gemini-2.5-flash"),
    schema: ReceiptSchema,
    messages: [{
      role: "user",
      content: [
        { type: "text", text: "Extract all data from this receipt. Be precise with amounts." },
        { type: "image", image: base64, mimeType: image.type },
      ],
    }],
  });

  return Response.json(receipt);
}
```

**Approach B — Tesseract.js (browser-side, privacy-first):**
```typescript
import Tesseract from "tesseract.js";

async function ocrReceipt(imageFile: File) {
  const { data: { text } } = await Tesseract.recognize(imageFile, "eng", {
    logger: m => console.log(m.progress), // Progress callback
  });
  return text; // Then send to AI for structured extraction
}
```

### 2. Receipt Data Schema

```typescript
// lib/schemas.ts
import { z } from "zod";

export const ReceiptSchema = z.object({
  merchant: z.object({
    name: z.string(),
    address: z.string().optional(),
    phone: z.string().optional(),
  }),
  date: z.string().describe("ISO date string"),
  items: z.array(z.object({
    name: z.string(),
    quantity: z.number().default(1),
    unitPrice: z.number(),
    totalPrice: z.number(),
  })),
  subtotal: z.number(),
  tax: z.number(),
  total: z.number(),
  paymentMethod: z.enum(["cash", "credit", "debit", "upi", "other"]).optional(),
  suggestedCategory: z.enum([
    "food", "groceries", "transport", "entertainment",
    "shopping", "utilities", "health", "education", "other"
  ]),
  confidence: z.number().min(0).max(1).describe("OCR confidence score"),
});
```

### 3. Expense Dashboard Components

```typescript
// components/dashboard/category-breakdown.tsx
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const CATEGORY_COLORS = {
  food: "#FF6B6B", groceries: "#4ECDC4", transport: "#45B7D1",
  entertainment: "#96CEB4", shopping: "#FFEAA7", utilities: "#DDA0DD",
  health: "#98D8C8", education: "#F7DC6F", other: "#AEB6BF",
};

export function CategoryBreakdown({ expenses }) {
  const byCategory = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {});

  const data = Object.entries(byCategory).map(([name, value]) => ({ name, value }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100}>
          {data.map(entry => (
            <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}
```

### 4. Camera Capture Component

Use the browser's MediaDevices API for a native camera experience.

```typescript
// components/receipt-scanner.tsx
"use client";
import { useRef, useState, useCallback } from "react";
import { Camera, Upload } from "lucide-react";

export function ReceiptScanner({ onCapture }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const startCamera = async () => {
    const mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" }, // Back camera on mobile
    });
    videoRef.current!.srcObject = mediaStream;
    setStream(mediaStream);
  };

  const capture = useCallback(() => {
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current!.videoWidth;
    canvas.height = videoRef.current!.videoHeight;
    canvas.getContext("2d")!.drawImage(videoRef.current!, 0, 0);
    canvas.toBlob(blob => onCapture(blob), "image/jpeg", 0.9);
    stream?.getTracks().forEach(t => t.stop());
  }, [stream]);

  return (
    <div>
      <video ref={videoRef} autoPlay playsInline className="rounded-lg" />
      <button onClick={capture}><Camera /> Capture Receipt</button>
      {/* Also offer file upload as fallback */}
    </div>
  );
}
```

### 5. Supabase Schema

```sql
create table expenses (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  merchant text not null,
  date date not null,
  category text not null,
  items jsonb default '[]',
  subtotal numeric(10,2),
  tax numeric(10,2),
  total numeric(10,2) not null,
  payment_method text,
  receipt_url text,             -- Store receipt image in Supabase Storage
  notes text,
  created_at timestamptz default now()
);

create index idx_expenses_user_date on expenses(user_id, date);
create index idx_expenses_category on expenses(category);
```

## Implementation Phases

### Phase 1: Receipt Scanning (Week 1)
- Camera capture and file upload
- Gemini Vision receipt extraction
- Extraction preview with edit capability
- Save to Supabase
- Expense list with basic filters

### Phase 2: Dashboard (Week 2)
- Monthly spending overview
- Category breakdown (pie chart)
- Spending trend over time (line chart)
- Budget vs actual per category (bar chart)
- Date range filtering

### Phase 3: Intelligence & Polish (Week 3)
- AI spending predictions (next month estimate)
- Anomaly detection (unusual expenses highlighted)
- Budget recommendations based on patterns
- CSV/PDF export for tax prep
- Dark mode, responsive (mobile-first for camera)
- PWA support (installable on phone)

## Free Resources

| Resource | Purpose | Free Tier |
|----------|---------|-----------|
| Google Gemini API | Vision + analysis | ~1M tokens/day |
| Tesseract.js | Browser OCR fallback | Open source |
| Supabase | Database + Storage | 500MB DB, 1GB storage |
| Recharts | Dashboard charts | Open source |
| Vercel | Hosting | 100GB bandwidth |

## Resume Talking Points

- **Multimodal AI**: Using Gemini Vision for image understanding — not just text models.
- **Production error handling**: Blurry photos, foreign receipts, partial reads — real-world edge cases.
- **Mobile-first UX**: Camera capture with back-facing lens shows mobile development skills.
- **Full data pipeline**: Image → OCR → extraction → categorization → analytics → export.
