"use client";

import { useAppData } from "@/hooks/useAppData";
import { useClock } from "@/hooks/useClock";
import {
  formatCurrency,
  formatMinutes,
  calculateDailyRate,
  getEstimatedEndTimeForAmount,
} from "@/lib/calculations";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ComparableItems } from "@/components/ComparableItems";

export default function DashboardPage() {
  const { data } = useAppData();
  const clock = useClock(data?.settings ?? null);

  const settings = data?.settings;
  const items = data?.comparableItems ?? [];

  if (!data || !settings) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">読み込み中...</p>
      </div>
    );
  }

  const dailyRate = calculateDailyRate(settings);
  const isDone = clock.progressPercent >= 100;
  const isBeforeWork = clock.elapsedMinutes === 0 && clock.progressPercent === 0;

  const nextMilestoneEta = clock.nextMilestone
    ? getEstimatedEndTimeForAmount(clock.nextMilestone, settings)
    : null;

  const currentTime = new Intl.DateTimeFormat("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(clock.now);

  const amountColor =
    clock.todayAmount >= 100000
      ? "text-amber-600"
      : clock.todayAmount >= 50000
      ? "text-blue-500"
      : "text-blue-600";

  const progressColor =
    clock.progressPercent >= 100
      ? "bg-amber-500"
      : clock.progressPercent >= 80
      ? "bg-indigo-500"
      : "bg-blue-500";

  return (
    <div className="space-y-4">
      {/* Main amount */}
      <Card className="overflow-hidden">
        <CardContent className="pt-6">
          <div className="text-center space-y-2 pb-6">
            <p className="text-xs text-gray-400 uppercase tracking-widest">今日の累積金額</p>
            <div className={`text-6xl font-bold tabular-nums tracking-tight ${amountColor}`}>
              {formatCurrency(clock.todayAmount)}
            </div>
            <p className="text-gray-400 text-sm font-mono">{currentTime}</p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-400">
              <span>¥0</span>
              <span>{Math.round(clock.progressPercent)}%</span>
              <span>{formatCurrency(dailyRate)}</span>
            </div>
            <Progress
              value={clock.progressPercent}
              className="h-3"
              indicatorClassName={progressColor}
            />
          </div>
        </CardContent>
      </Card>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-xs text-gray-400 mb-1">残り勤務時間</p>
            <p className="text-lg font-semibold text-gray-800">
              {isDone ? "終了" : isBeforeWork ? "未開始" : formatMinutes(clock.remainingMinutes)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-xs text-gray-400 mb-1">今日の到達予定</p>
            <p className="text-lg font-semibold text-gray-800">{formatCurrency(dailyRate)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-xs text-gray-400 mb-1">時間単価</p>
            <p className="text-lg font-semibold text-gray-800">
              {formatCurrency(Math.round(clock.hourlyRate))}
              <span className="text-xs text-gray-400"> /h</span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-xs text-gray-400 mb-1">分単価</p>
            <p className="text-lg font-semibold text-gray-800">
              {formatCurrency(Math.round(clock.minuteRate))}
              <span className="text-xs text-gray-400"> /min</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Next milestone */}
      {clock.nextMilestone && !isDone && (
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 mb-0.5">次のマイルストーン</p>
                <p className="text-sm font-semibold text-gray-800">
                  {formatCurrency(clock.nextMilestone)}まで
                  <span className="text-blue-600 ml-1">
                    あと{formatCurrency(clock.nextMilestone - clock.todayAmount)}
                  </span>
                </p>
              </div>
              {nextMilestoneEta && (
                <div className="text-right">
                  <p className="text-xs text-gray-400">到達予定</p>
                  <p className="text-xl font-bold text-gray-700 font-mono">{nextMilestoneEta}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {isDone && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-amber-700 font-semibold">本日の稼働完了</p>
            <p className="text-sm text-amber-600 mt-1">
              今日の成果物は{formatCurrency(dailyRate)}で買いたいものになっていますか？
            </p>
          </CardContent>
        </Card>
      )}

      {/* Comparable items */}
      {clock.todayAmount > 0 && (
        <ComparableItems
          amount={clock.todayAmount}
          items={items}
          question={`この作業は、{amount}で買いたい成果物になっていますか？`}
        />
      )}
    </div>
  );
}
