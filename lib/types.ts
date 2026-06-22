export type Category =
  | "food"
  | "daily"
  | "themePark"
  | "travel"
  | "hotel"
  | "experience"
  | "learning"
  | "wellness"
  | "gadget"
  | "homeAppliance"
  | "work";

export type Confidence = "fixed" | "range" | "rough";

export type ComparableItem = {
  id: string;
  name: string;
  category: Category;
  amountMin: number;
  amountMax?: number;
  unitLabel: string;
  description: string;
  questionText: string;
  confidence: Confidence;
  sourceName?: string;
  sourceUrl?: string;
  lastCheckedAt?: string;
  isDefault: boolean;
};

export type Settings = {
  monthlyRate: number;
  workDaysPerMonth: number;
  workStartTime: string;
  workEndTime: string;
  breakMinutes: number;
  dailyWorkingHours: number;
  excludeWeekends: boolean;
  excludeHolidays: boolean;
  currency: "JPY";
};

export type Reflection = {
  id: string;
  date: string;
  taskName: string;
  startTime: string;
  endTime: string;
  minutesSpent: number;
  calculatedAmount: number;
  outputUrl?: string;
  wouldBuy: "yes" | "maybe" | "no";
  checkedItems: string[];
  memo: string;
  createdAt: string;
};

export type DailyLog = {
  id: string;
  date: string;
  totalWorkingMinutes: number;
  totalAmount: number;
  reflections: Reflection[];
  endOfDayMemo?: string;
  createdAt: string;
};

export type AppData = {
  settings: Settings;
  comparableItems: ComparableItem[];
  reflections: Reflection[];
  dailyLogs: DailyLog[];
};
