"use client";

import { useMemo } from "react";
import { useAppData } from "@/hooks/useAppData";
import { useClock } from "@/hooks/useClock";
import {
  calculateMonthlyAmount,
  getMonthlyProgressPercent,
  getTotalWorkDaysInMonth,
  getElapsedWorkDaysThisMonth,
  getRemainingWorkDaysThisMonth,
  formatCurrency,
  getComparableDisplays,
} from "@/lib/calculations";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function MonthlyPage() {
  const { data } = useAppData();
  const clock = useClock(data?.settings ?? null);

  const settings = data?.settings;
  const items = data?.comparableItems ?? [];

  const monthly = useMemo(() => {
    if (!settings) return null;
    const now = clock.now;
    const year = now.getFullYear();
    const month = now.getMonth();

    const monthlyAmount = calculateMonthlyAmount(now, settings);
    const progressPercent = getMonthlyProgressPercent(monthlyAmount, settings);
    const totalWorkDays = getTotalWorkDaysInMonth(year, month, settings.excludeWeekends);
    const elapsedWorkDays = getElapsedWorkDaysThisMonth(now, settings);
    const remainingWorkDays = getRemainingWorkDaysThisMonth(now, settings);

    return {
      monthlyAmount,
      progressPercent,
      totalWorkDays,
      elapsedWorkDays: Math.floor(elapsedWorkDays),
      remainingWorkDays,
    };
  }, [clock.now, settings]);

  if (!data || !settings || !monthly) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">読み込み中...</p>
      </div>
    );
  }

  const monthlyDisplays = getComparableDisplays(monthly.monthlyAmount, items);

  const progressColor =
    monthly.progressPercent >= 80
      ? "bg-amber-500"
      : monthly.progressPercent >= 50
      ? "bg-indigo-500"
      : "bg-blue-500";

  const amountColor =
    monthly.monthlyAmount >= 2000000
      ? "text-amber-600"
      : monthly.monthlyAmount >= 1000000
      ? "text-blue-500"
      : "text-blue-600";

  const monthName = new Intl.DateTimeFormat("ja-JP", { month: "long" }).format(clock.now);

  return (
    <div className="space-y-4">
      {/* Monthly amount */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-2 pb-6">
            <p className="text-xs text-gray-400 uppercase tracking-widest">
              {monthName}の累積金額
            </p>
            <div className={`text-6xl font-bold tabular-nums tracking-tight ${amountColor}`}>
              {formatCurrency(monthly.monthlyAmount)}
            </div>
            <p className="text-gray-400 text-sm">
              月単価 {formatCurrency(settings.monthlyRate)} に対して
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-400">
              <span>¥0</span>
              <span>{monthly.progressPercent.toFixed(1)}%</span>
              <span>{formatCurrency(settings.monthlyRate)}</span>
            </div>
            <Progress
              value={monthly.progressPercent}
              className="h-3"
              indicatorClassName={progressColor}
            />
          </div>
        </CardContent>
      </Card>

      {/* Work days grid */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-xs text-gray-400 mb-1">今月の営業日数</p>
            <p className="text-2xl font-bold text-gray-800">{monthly.totalWorkDays}</p>
            <p className="text-xs text-gray-400">日</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-xs text-gray-400 mb-1">経過営業日</p>
            <p className="text-2xl font-bold text-gray-800">{monthly.elapsedWorkDays}</p>
            <p className="text-xs text-gray-400">日</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-xs text-gray-400 mb-1">残り営業日</p>
            <p className="text-2xl font-bold text-gray-800">{monthly.remainingWorkDays}</p>
            <p className="text-xs text-gray-400">日</p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly question */}
      <Card>
        <CardContent className="pt-5 pb-5">
          <p className="text-sm text-gray-700 leading-relaxed">
            <span className="text-gray-400 text-xs uppercase tracking-wide block mb-2">今月の問い</span>
            今月ここまでの成果は、
            <span className="text-amber-600 font-semibold">
              {formatCurrency(monthly.monthlyAmount)}
            </span>
            の価値として説明できますか？
          </p>

          <div className="mt-4 space-y-2">
            {[
              "今月の成果を一言で説明できるか",
              "顧客・上司の期待に応えられているか",
              "単価に見合うスピードで進んでいるか",
              "月末に向けて残作業は整理されているか",
            ].map((q, i) => (
              <div key={i} className="flex gap-2 text-sm text-gray-500">
                <span className="text-gray-300">□</span>
                {q}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Comparable items */}
      {monthlyDisplays.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>この金額でできること</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {monthlyDisplays.map(({ item, text }) => (
              <div key={item.id} className="flex items-start gap-2 text-sm">
                <span className="text-gray-300 mt-0.5">・</span>
                <span className="text-gray-700 flex-1">{text}</span>
                {item.confidence !== "fixed" && (
                  <Badge variant="outline" className="shrink-0 text-[10px]">
                    {item.confidence === "range" ? "目安" : "参考"}
                  </Badge>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Monthly detail */}
      <Card>
        <CardHeader>
          <CardTitle>月次詳細</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">月単価</span>
            <span className="text-gray-800 font-medium">{formatCurrency(settings.monthlyRate)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">今月の累積金額</span>
            <span className="text-gray-800 font-medium">{formatCurrency(monthly.monthlyAmount)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">残り稼げる金額</span>
            <span className="text-gray-800 font-medium">
              {formatCurrency(Math.max(0, settings.monthlyRate - monthly.monthlyAmount))}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">1日あたり単価</span>
            <span className="text-gray-800 font-medium">
              {formatCurrency(settings.monthlyRate / settings.workDaysPerMonth)}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
