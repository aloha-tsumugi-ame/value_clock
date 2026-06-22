import { Settings, ComparableItem } from "./types";

export function getElapsedWorkingMinutesToday(now: Date, settings: Settings): number {
  const dayOfWeek = now.getDay();
  if (settings.excludeWeekends && (dayOfWeek === 0 || dayOfWeek === 6)) return 0;

  const [startHour, startMin] = settings.workStartTime.split(":").map(Number);
  const [endHour, endMin] = settings.workEndTime.split(":").map(Number);

  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;
  const maxWorkMinutes = settings.dailyWorkingHours * 60;
  const totalPeriod = endMinutes - startMinutes;

  const nowMinutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;

  if (nowMinutes <= startMinutes) return 0;
  if (nowMinutes >= endMinutes) return maxWorkMinutes;

  const ratio = (nowMinutes - startMinutes) / totalPeriod;
  return Math.min(ratio * maxWorkMinutes, maxWorkMinutes);
}

export function calculateDailyRate(settings: Settings): number {
  return settings.monthlyRate / settings.workDaysPerMonth;
}

export function calculateHourlyRate(settings: Settings): number {
  return calculateDailyRate(settings) / settings.dailyWorkingHours;
}

export function calculateMinuteRate(settings: Settings): number {
  return calculateHourlyRate(settings) / 60;
}

export function calculateTodayAmount(elapsedMinutes: number, settings: Settings): number {
  const minuteRate = calculateMinuteRate(settings);
  return Math.round(elapsedMinutes * minuteRate);
}

export function getDayProgressPercent(elapsedMinutes: number, settings: Settings): number {
  return Math.min((elapsedMinutes / (settings.dailyWorkingHours * 60)) * 100, 100);
}

export function getRemainingWorkMinutes(elapsedMinutes: number, settings: Settings): number {
  return Math.max(0, settings.dailyWorkingHours * 60 - elapsedMinutes);
}

export function getEstimatedEndTimeForAmount(
  targetAmount: number,
  settings: Settings
): string | null {
  const dailyRate = calculateDailyRate(settings);
  if (targetAmount > dailyRate) return null;

  const [startHour, startMin] = settings.workStartTime.split(":").map(Number);
  const [endHour, endMin] = settings.workEndTime.split(":").map(Number);

  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;
  const totalPeriod = endMinutes - startMinutes;

  const ratio = targetAmount / dailyRate;
  const arrivalMinutes = startMinutes + ratio * totalPeriod;

  const h = Math.floor(arrivalMinutes / 60);
  const m = Math.floor(arrivalMinutes % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function getElapsedWorkDaysThisMonth(now: Date, settings: Settings): number {
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();

  let count = 0;

  for (let d = 1; d < today; d++) {
    const day = new Date(year, month, d).getDay();
    if (!settings.excludeWeekends || (day !== 0 && day !== 6)) {
      count++;
    }
  }

  const todayDay = now.getDay();
  if (!settings.excludeWeekends || (todayDay !== 0 && todayDay !== 6)) {
    const elapsedToday = getElapsedWorkingMinutesToday(now, settings);
    const todayProgress = elapsedToday / (settings.dailyWorkingHours * 60);
    count += todayProgress;
  }

  return count;
}

export function getTotalWorkDaysInMonth(year: number, month: number, excludeWeekends: boolean): number {
  if (!excludeWeekends) return 20;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let count = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const day = new Date(year, month, d).getDay();
    if (day !== 0 && day !== 6) count++;
  }
  return count;
}

export function calculateMonthlyAmount(now: Date, settings: Settings): number {
  const dailyRate = calculateDailyRate(settings);
  const elapsedDays = getElapsedWorkDaysThisMonth(now, settings);
  return Math.round(elapsedDays * dailyRate);
}

export function getMonthlyProgressPercent(monthlyAmount: number, settings: Settings): number {
  return Math.min((monthlyAmount / settings.monthlyRate) * 100, 100);
}

export function getRemainingWorkDaysThisMonth(now: Date, settings: Settings): number {
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let count = 0;
  for (let d = today + 1; d <= daysInMonth; d++) {
    const day = new Date(year, month, d).getDay();
    if (!settings.excludeWeekends || (day !== 0 && day !== 6)) {
      count++;
    }
  }
  return count;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  if (h === 0) return `${m}分`;
  if (m === 0) return `${h}時間`;
  return `${h}時間${m}分`;
}

function getUnitSuffix(unitLabel: string): string {
  const stripped = unitLabel.replace(/^[0-9〜\s片道複数]+/, "").trim();
  if (stripped.endsWith("分")) return stripped;
  return stripped + "分";
}

export type ComparableDisplay = {
  item: ComparableItem;
  text: string;
  qty: number;
};

export function getComparableDisplays(
  amount: number,
  items: ComparableItem[]
): ComparableDisplay[] {
  if (amount <= 0) return [];

  const candidates = items.filter((item) => item.amountMin <= amount * 1.25);

  const scored = candidates.map((item) => {
    const qty = amount / item.amountMin;
    let score = 0;
    if (qty >= 1 && qty <= 10) score = 100 - Math.abs(qty - 3) * 5;
    else if (qty < 1) score = qty * 40;
    else score = Math.max(0, 50 - qty * 2);
    if (item.confidence === "fixed") score += 5;
    return { item, qty, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const categoryCount: Record<string, number> = {};
  const selected: ComparableDisplay[] = [];

  for (const { item, qty } of scored) {
    if (selected.length >= 6) break;
    const count = categoryCount[item.category] ?? 0;
    if (count >= 2) continue;
    categoryCount[item.category] = count + 1;

    let text: string;
    if (qty < 0.8) {
      text = `${item.name}に近い金額`;
    } else if (qty < 1.5) {
      text = `${item.name} ${item.unitLabel}`;
    } else {
      const suffix = getUnitSuffix(item.unitLabel);
      const qtyStr = qty < 10 ? qty.toFixed(1) : String(Math.round(qty));
      text = `${item.name} 約${qtyStr}${suffix}`;
    }

    selected.push({ item, text, qty });
  }

  return selected;
}

export function getNextMilestone(amount: number): number | null {
  const milestones = [1000, 3000, 5000, 10000, 30000, 50000, 60000, 100000, 125000];
  return milestones.find((m) => m > amount) ?? null;
}

export function minutesFromTimeString(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}
