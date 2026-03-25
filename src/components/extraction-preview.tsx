"use client";

import { useState } from "react";
import { Check, Pencil, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CategoryBadge } from "./category-badge";
import { CATEGORY_CONFIG, ALL_CATEGORIES } from "@/lib/categories";
import { formatCurrency } from "@/lib/analytics";
import type { ReceiptData, Category } from "@/types";
import { motion } from "framer-motion";

interface ExtractionPreviewProps {
  data: ReceiptData;
  onSave: (data: ReceiptData) => void;
  onDiscard: () => void;
}

export function ExtractionPreview({
  data,
  onSave,
  onDiscard,
}: ExtractionPreviewProps) {
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<ReceiptData>(data);

  const handleSave = () => {
    if (editing) {
      setEditing(false);
    }
    onSave(editData);
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    const items = [...editData.items];
    items[index] = { ...items[index], [field]: value };
    setEditData({ ...editData, items });
  };

  const removeItem = (index: number) => {
    const items = editData.items.filter((_, i) => i !== index);
    setEditData({ ...editData, items });
  };

  const confidenceColor =
    editData.confidence > 0.8
      ? "text-green-600"
      : editData.confidence > 0.5
        ? "text-yellow-600"
        : "text-red-600";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-lg">Extracted Receipt Data</CardTitle>
            <p className={`text-sm ${confidenceColor}`}>
              {Math.round(editData.confidence * 100)}% confidence
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditing(!editing)}
            >
              <Pencil className="h-4 w-4 mr-1" />
              {editing ? "Done" : "Edit"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Merchant */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground">Merchant</label>
              {editing ? (
                <Input
                  value={editData.merchant.name}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      merchant: { ...editData.merchant, name: e.target.value },
                    })
                  }
                />
              ) : (
                <p className="font-medium">{editData.merchant.name}</p>
              )}
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Date</label>
              {editing ? (
                <Input
                  type="date"
                  value={editData.date}
                  onChange={(e) =>
                    setEditData({ ...editData, date: e.target.value })
                  }
                />
              ) : (
                <p className="font-medium">{editData.date}</p>
              )}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="text-xs text-muted-foreground">Category</label>
            {editing ? (
              <Select
                value={editData.suggestedCategory}
                onValueChange={(v) =>
                  setEditData({
                    ...editData,
                    suggestedCategory: v as Category,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {CATEGORY_CONFIG[cat].icon} {CATEGORY_CONFIG[cat].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="mt-1">
                <CategoryBadge category={editData.suggestedCategory} />
              </div>
            )}
          </div>

          {/* Items */}
          <div>
            <label className="text-xs text-muted-foreground">Items</label>
            <div className="mt-1 space-y-2">
              {editData.items.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 rounded-md bg-muted/50 p-2 text-sm"
                >
                  {editing ? (
                    <>
                      <Input
                        className="flex-1 h-8"
                        value={item.name}
                        onChange={(e) => updateItem(i, "name", e.target.value)}
                      />
                      <Input
                        className="w-16 h-8"
                        type="number"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(i, "quantity", Number(e.target.value))
                        }
                      />
                      <Input
                        className="w-24 h-8"
                        type="number"
                        step="0.01"
                        value={item.totalPrice}
                        onChange={(e) =>
                          updateItem(i, "totalPrice", Number(e.target.value))
                        }
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(i)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <span className="flex-1">{item.name}</span>
                      <span className="text-muted-foreground">
                        x{item.quantity}
                      </span>
                      <span className="font-medium">
                        {formatCurrency(item.totalPrice)}
                      </span>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="border-t pt-3 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              {editing ? (
                <Input
                  className="w-28 h-7 text-right"
                  type="number"
                  step="0.01"
                  value={editData.subtotal}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      subtotal: Number(e.target.value),
                    })
                  }
                />
              ) : (
                <span>{formatCurrency(editData.subtotal)}</span>
              )}
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax</span>
              {editing ? (
                <Input
                  className="w-28 h-7 text-right"
                  type="number"
                  step="0.01"
                  value={editData.tax}
                  onChange={(e) =>
                    setEditData({ ...editData, tax: Number(e.target.value) })
                  }
                />
              ) : (
                <span>{formatCurrency(editData.tax)}</span>
              )}
            </div>
            <div className="flex justify-between font-semibold text-base">
              <span>Total</span>
              {editing ? (
                <Input
                  className="w-28 h-8 text-right font-semibold"
                  type="number"
                  step="0.01"
                  value={editData.total}
                  onChange={(e) =>
                    setEditData({ ...editData, total: Number(e.target.value) })
                  }
                />
              ) : (
                <span>{formatCurrency(editData.total)}</span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button onClick={handleSave} className="flex-1">
              <Check className="h-4 w-4 mr-2" />
              Save Expense
            </Button>
            <Button variant="outline" onClick={onDiscard}>
              <Trash2 className="h-4 w-4 mr-2" />
              Discard
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
