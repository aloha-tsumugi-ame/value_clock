"use client";

import { useState } from "react";
import { useAppData } from "@/hooks/useAppData";
import { Settings, ComparableItem, Category, Confidence } from "@/lib/types";
import { DEFAULT_COMPARABLE_ITEMS } from "@/lib/data";
import { formatCurrency, calculateDailyRate, calculateHourlyRate, calculateMinuteRate } from "@/lib/calculations";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Plus, Pencil, Trash2, X } from "lucide-react";

const CATEGORY_LABELS: Record<Category, string> = {
  food: "食事",
  daily: "日用品",
  themePark: "テーマパーク",
  travel: "旅行",
  hotel: "ホテル",
  experience: "体験",
  learning: "学習",
  wellness: "ウェルネス",
  gadget: "ガジェット",
  homeAppliance: "家電",
  work: "仕事",
};

const CONFIDENCE_LABELS: Record<Confidence, string> = {
  fixed: "定価",
  range: "目安",
  rough: "参考",
};

type ItemFormState = Omit<ComparableItem, "id" | "isDefault"> & { id?: string };

const emptyItemForm = (): ItemFormState => ({
  name: "",
  category: "experience",
  amountMin: 0,
  amountMax: undefined,
  unitLabel: "1回",
  description: "",
  questionText: "",
  confidence: "fixed",
});

export default function SettingsPage() {
  const { data, updateSettings, updateComparableItems, reset } = useAppData();
  const [saved, setSaved] = useState(false);
  const [editingItem, setEditingItem] = useState<ItemFormState | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">読み込み中...</p>
      </div>
    );
  }

  const settings = data.settings;
  const items = data.comparableItems;

  const handleSettingChange = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    updateSettings({ ...settings, [key]: value });
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDeleteItem = (id: string) => {
    updateComparableItems(items.filter((i) => i.id !== id));
  };

  const handleSaveItem = () => {
    if (!editingItem || !editingItem.name.trim()) return;
    if (editingItem.id) {
      updateComparableItems(
        items.map((i) =>
          i.id === editingItem.id
            ? { ...editingItem, id: editingItem.id, isDefault: false } as ComparableItem
            : i
        )
      );
    } else {
      updateComparableItems([...items, { ...editingItem, id: crypto.randomUUID(), isDefault: false }]);
    }
    setEditingItem(null);
  };

  const daily = calculateDailyRate(settings);
  const hourly = calculateHourlyRate(settings);
  const minute = calculateMinuteRate(settings);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">設定</h1>
        <p className="text-sm text-gray-500 mt-1">単価・勤務条件・比較対象を編集します</p>
      </div>

      {/* Rate settings */}
      <Card>
        <CardHeader>
          <CardTitle>単価設定</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="monthlyRate">月単価（円）</Label>
            <Input
              id="monthlyRate"
              type="number"
              value={settings.monthlyRate}
              onChange={(e) => handleSettingChange("monthlyRate", Number(e.target.value))}
              min={0}
              step={10000}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="workDaysPerMonth">月の稼働日数</Label>
            <Input
              id="workDaysPerMonth"
              type="number"
              value={settings.workDaysPerMonth}
              onChange={(e) => handleSettingChange("workDaysPerMonth", Number(e.target.value))}
              min={1}
              max={31}
            />
          </div>
          <div className="rounded-lg bg-gray-50 border border-gray-200 px-4 py-3 space-y-2">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">計算結果</p>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <div>
                <p className="text-gray-400 text-xs">1日単価</p>
                <p className="text-gray-800 font-semibold">{formatCurrency(Math.round(daily))}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">時間単価</p>
                <p className="text-gray-800 font-semibold">{formatCurrency(Math.round(hourly))}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">分単価</p>
                <p className="text-gray-800 font-semibold">{formatCurrency(Math.round(minute))}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Work hours settings */}
      <Card>
        <CardHeader>
          <CardTitle>勤務時間設定</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="workStartTime">勤務開始</Label>
              <Input
                id="workStartTime"
                type="time"
                value={settings.workStartTime}
                onChange={(e) => handleSettingChange("workStartTime", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="workEndTime">勤務終了</Label>
              <Input
                id="workEndTime"
                type="time"
                value={settings.workEndTime}
                onChange={(e) => handleSettingChange("workEndTime", e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="breakMinutes">休憩時間（分）</Label>
              <Input
                id="breakMinutes"
                type="number"
                value={settings.breakMinutes}
                onChange={(e) => handleSettingChange("breakMinutes", Number(e.target.value))}
                min={0}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dailyWorkingHours">実働時間（時間）</Label>
              <Input
                id="dailyWorkingHours"
                type="number"
                value={settings.dailyWorkingHours}
                onChange={(e) => handleSettingChange("dailyWorkingHours", Number(e.target.value))}
                min={1}
                max={24}
              />
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>土日を除外する</Label>
              <button
                type="button"
                onClick={() => handleSettingChange("excludeWeekends", !settings.excludeWeekends)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.excludeWeekends ? "bg-blue-600" : "bg-gray-200"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    settings.excludeWeekends ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <Label>祝日を除外する</Label>
              <button
                type="button"
                onClick={() => handleSettingChange("excludeHolidays", !settings.excludeHolidays)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.excludeHolidays ? "bg-blue-600" : "bg-gray-200"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    settings.excludeHolidays ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} variant={saved ? "secondary" : "default"}>
          {saved ? (
            <><CheckCircle2 className="h-4 w-4" />保存済み</>
          ) : (
            "設定を保存"
          )}
        </Button>
      </div>

      {/* Comparable items */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>比較対象データ</CardTitle>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => setShowResetConfirm(true)} className="text-xs">
                初期値に戻す
              </Button>
              <Button size="sm" onClick={() => setEditingItem(emptyItemForm())}>
                <Plus className="h-4 w-4" />追加
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 px-3 py-2.5"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800 truncate">{item.name}</p>
                <p className="text-xs text-gray-400">
                  {formatCurrency(item.amountMin)}
                  {item.amountMax && `〜${formatCurrency(item.amountMax)}`}
                  {" · "}{CATEGORY_LABELS[item.category]}
                  {" · "}<span className="text-gray-300">{CONFIDENCE_LABELS[item.confidence]}</span>
                </p>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => setEditingItem({ ...item })} className="p-1.5 text-gray-400 hover:text-gray-700">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => handleDeleteItem(item.id)} className="p-1.5 text-gray-400 hover:text-red-500">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Data reset */}
      <Card className="border-red-100">
        <CardHeader>
          <CardTitle>データ管理</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500 mb-3">
            すべての設定・振り返りデータを初期値にリセットします。この操作は元に戻せません。
          </p>
          <Button variant="destructive" size="sm" onClick={() => reset()}>
            すべてのデータをリセット
          </Button>
        </CardContent>
      </Card>

      {/* Edit item dialog */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="relative max-w-md w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <button onClick={() => setEditingItem(null)} className="absolute right-4 top-4 text-gray-400 hover:text-gray-700">
              <X className="h-4 w-4" />
            </button>
            <h2 className="text-base font-semibold text-gray-900 mb-4">
              {editingItem.id ? "比較対象を編集" : "比較対象を追加"}
            </h2>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>名前</Label>
                <Input value={editingItem.name} onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })} placeholder="例：叙々苑 吟味ランチ" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>最低金額（円）</Label>
                  <Input type="number" value={editingItem.amountMin} onChange={(e) => setEditingItem({ ...editingItem, amountMin: Number(e.target.value) })} min={0} />
                </div>
                <div className="space-y-1.5">
                  <Label>最高金額（任意）</Label>
                  <Input type="number" value={editingItem.amountMax ?? ""} onChange={(e) => setEditingItem({ ...editingItem, amountMax: e.target.value ? Number(e.target.value) : undefined })} min={0} placeholder="任意" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>単位ラベル</Label>
                <Input value={editingItem.unitLabel} onChange={(e) => setEditingItem({ ...editingItem, unitLabel: e.target.value })} placeholder="例：1回、1台、1人分" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>カテゴリ</Label>
                  <select value={editingItem.category} onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value as Category })} className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                    {Object.entries(CATEGORY_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label>信頼度</Label>
                  <select value={editingItem.confidence} onChange={(e) => setEditingItem({ ...editingItem, confidence: e.target.value as Confidence })} className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                    {Object.entries(CONFIDENCE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>問いかけテキスト</Label>
                <Input value={editingItem.questionText} onChange={(e) => setEditingItem({ ...editingItem, questionText: e.target.value })} placeholder="例：この作業は〇〇分の価値がありますか？" />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <Button variant="outline" className="flex-1" onClick={() => setEditingItem(null)}>キャンセル</Button>
              <Button className="flex-1" onClick={handleSaveItem} disabled={!editingItem.name.trim()}>保存する</Button>
            </div>
          </div>
        </div>
      )}

      {/* Reset confirm */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="max-w-sm w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
            <h2 className="text-base font-semibold text-gray-900 mb-2">初期値に戻す</h2>
            <p className="text-sm text-gray-500 mb-5">比較対象データを初期値に戻します。追加・編集したデータは失われます。</p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowResetConfirm(false)}>キャンセル</Button>
              <Button variant="destructive" className="flex-1" onClick={() => { updateComparableItems(DEFAULT_COMPARABLE_ITEMS); setShowResetConfirm(false); }}>リセットする</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
