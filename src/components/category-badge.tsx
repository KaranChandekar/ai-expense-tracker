"use client";

import { Badge } from "@/components/ui/badge";
import { CATEGORY_CONFIG } from "@/lib/categories";
import type { Category } from "@/types";

export function CategoryBadge({ category }: { category: Category }) {
  const config = CATEGORY_CONFIG[category];
  return (
    <Badge variant="secondary" className={`${config.bgColor} border-0`}>
      <span className="mr-1">{config.icon}</span>
      {config.label}
    </Badge>
  );
}
