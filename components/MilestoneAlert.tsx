"use client";

import { X } from "lucide-react";
import { Milestone } from "@/lib/milestones";
import { formatCurrency } from "@/lib/calculations";
import { Button } from "./ui/button";

type Props = {
  milestone: Milestone;
  onClose: () => void;
};

export function MilestoneAlert({ milestone, onClose }: Props) {
  const isHighValue = milestone.amount >= 100000;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div
        className={`relative max-w-md w-full rounded-2xl border p-6 shadow-2xl ${
          isHighValue
            ? "bg-amber-950 border-amber-700"
            : "bg-zinc-900 border-zinc-700"
        }`}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-zinc-500 hover:text-zinc-300"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4">
          <div
            className={`text-xs font-bold uppercase tracking-widest mb-2 ${
              isHighValue ? "text-amber-400" : "text-blue-400"
            }`}
          >
            マイルストーン到達
          </div>
          <div
            className={`text-2xl font-bold mb-1 ${
              isHighValue ? "text-amber-300" : "text-white"
            }`}
          >
            {formatCurrency(milestone.amount)}
          </div>
          <p className="text-sm font-semibold text-zinc-200">{milestone.title}</p>
        </div>

        <p className="text-sm text-zinc-300 whitespace-pre-line mb-4">{milestone.body}</p>

        {milestone.extra && (
          <div className="border-t border-zinc-700 pt-4 space-y-2">
            <p className="text-xs text-zinc-500 font-medium uppercase tracking-wide">追加チェック</p>
            <ul className="space-y-1">
              {milestone.extra.map((item, i) => (
                <li key={i} className="text-sm text-zinc-300 flex gap-2">
                  <span className="text-zinc-600">□</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        <Button onClick={onClose} variant={isHighValue ? "amber" : "default"} className="mt-5 w-full">
          確認しました
        </Button>
      </div>
    </div>
  );
}
