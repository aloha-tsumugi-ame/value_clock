import { AppData, Settings, ComparableItem, Reflection } from "./types";
import { DEFAULT_SETTINGS, DEFAULT_COMPARABLE_ITEMS } from "./data";

const STORAGE_KEY = "value_clock_data";

function getDefaultData(): AppData {
  return {
    settings: DEFAULT_SETTINGS,
    comparableItems: DEFAULT_COMPARABLE_ITEMS,
    reflections: [],
    dailyLogs: [],
  };
}

export function loadAppData(): AppData {
  if (typeof window === "undefined") return getDefaultData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultData();
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
      comparableItems: parsed.comparableItems ?? DEFAULT_COMPARABLE_ITEMS,
      reflections: parsed.reflections ?? [],
      dailyLogs: parsed.dailyLogs ?? [],
    };
  } catch {
    return getDefaultData();
  }
}

export function saveAppData(data: AppData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function saveSettings(settings: Settings): void {
  const data = loadAppData();
  saveAppData({ ...data, settings });
}

export function saveComparableItems(items: ComparableItem[]): void {
  const data = loadAppData();
  saveAppData({ ...data, comparableItems: items });
}

export function saveReflection(reflection: Reflection): void {
  const data = loadAppData();
  const existing = data.reflections.findIndex((r) => r.id === reflection.id);
  if (existing >= 0) {
    data.reflections[existing] = reflection;
  } else {
    data.reflections.unshift(reflection);
  }
  saveAppData(data);
}

export function resetAppData(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
