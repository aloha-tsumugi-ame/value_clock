"use client";

import { Play, Pause, RotateCcw } from "lucide-react";
import { useStopwatch } from "@/hooks/useStopwatch";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { formatCurrency } from "@/lib/calculations";
import { ComparableItem } from "@/lib/types";
import { getComparableDisplays } from "@/lib/calculations";
import { Badge } from "./ui/badge";

function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

type Props = {
  minuteRate: number;
  comparableItems: ComparableItem[];
};

export function Stopwatch({ minuteRate, comparableItems }: Props) {
  const { isRunning, elapsedMs, start, pause, reset } = useStopwatch();

  const elapsedMinutes = elapsedMs / 60000;
  const amount = Math.round(elapsedMinutes * minuteRate);
  const secondRate = minuteRate / 60;

  const displays = elapsedMs > 0 ? getComparableDisplays(amount, comparableItems).slice(0, 3) : [];

  const amountColor = amount >= 100000 ? "text-amber-600" : amount >= 50000 ? "text-blue-500" : "text-blue-600";

  return (
    <Card>
      <CardContent className="pt-6 pb-6">
        <p className="text-xs text-gray-400 uppercase tracking-widest text-center mb-4">ストップウォッチ</p>

        {/* Time display */}
        <div className="text-center mb-2">
          <span className="text-5xl font-bold tabular-nums tracking-tight text-gray-800 font-mono">
            {formatElapsed(elapsedMs)}
          </span>
        </div>

        {/* Amount */}
        <div className="text-center mb-1">
          <span className={`text-3xl font-bold tabular-nums ${amountColor}`}>
            {formatCurrency(amount)}
          </span>
        </div>

        {/* Per-second rate */}
        <div className="text-center mb-6">
          <span className="text-xs text-gray-400">
            {formatCurrency(Math.round(secondRate * 10) / 10)} / 秒
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={reset}
            disabled={elapsedMs === 0}
            className="text-gray-400 hover:text-gray-700"
          >
            <RotateCcw className="h-5 w-5" />
          </Button>

          <button
            onClick={isRunning ? pause : start}
            className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-md transition-all ${
              isRunning
                ? "bg-gray-700 hover:bg-gray-800"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {isRunning ? (
              <Pause className="h-7 w-7" />
            ) : (
              <Play className="h-7 w-7 translate-x-0.5" />
            )}
          </button>

          <div className="w-10" />
        </div>

        {/* Comparable items for current amount */}
        {displays.length > 0 && (
          <div className="mt-5 pt-4 border-t border-gray-100 space-y-1.5">
            {displays.map(({ item, text }) => (
              <div key={item.id} className="flex items-start gap-1.5 text-xs">
                <span className="text-gray-300">・</span>
                <span className="text-gray-600 flex-1">{text}</span>
                {item.confidence !== "fixed" && (
                  <Badge variant="outline" className="text-[10px] shrink-0">{item.confidence === "range" ? "目安" : "参考"}</Badge>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
