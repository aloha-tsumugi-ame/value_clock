"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import { QUALITY_CHECKLIST } from "@/lib/data";
import { formatCurrency } from "@/lib/calculations";

type Props = {
  amount: number;
};

export function QualityChecklist({ amount }: Props) {
  const [checked, setChecked] = useState<Set<string>>(new Set());

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const checkedCount = checked.size;
  const totalCount = QUALITY_CHECKLIST.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Value Check</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-zinc-300">
          この作業は、
          <span className="text-amber-400 font-semibold">{formatCurrency(amount)}</span>
          で買いたい成果物になっていますか？
        </p>

        <div className="space-y-3">
          {QUALITY_CHECKLIST.map(({ id, label }) => (
            <div key={id} className="flex items-center gap-3">
              <Checkbox
                id={id}
                checked={checked.has(id)}
                onCheckedChange={() => toggle(id)}
              />
              <Label
                htmlFor={id}
                className={checked.has(id) ? "text-zinc-500 line-through" : "text-zinc-300"}
              >
                {label}
              </Label>
            </div>
          ))}
        </div>

        {checkedCount === totalCount && (
          <div className="rounded-lg bg-green-950 border border-green-800 px-4 py-3">
            <p className="text-sm text-green-400 font-medium">
              全項目チェック済み。成果物を確認・提出してください。
            </p>
          </div>
        )}
        {checkedCount > 0 && checkedCount < totalCount && (
          <p className="text-xs text-zinc-500">
            {checkedCount} / {totalCount} 項目チェック済み
          </p>
        )}
      </CardContent>
    </Card>
  );
}
