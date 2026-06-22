"use client";

import { useAppData } from "@/hooks/useAppData";
import { useClock } from "@/hooks/useClock";
import { Stopwatch } from "@/components/Stopwatch";

export default function StopwatchPage() {
  const { data } = useAppData();
  const clock = useClock(data?.settings ?? null);

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">読み込み中...</p>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto">
      <Stopwatch minuteRate={clock.minuteRate} comparableItems={data.comparableItems} />
    </div>
  );
}
