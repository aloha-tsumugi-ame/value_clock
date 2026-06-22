"use client";

import { useState, useEffect, useCallback } from "react";
import { AppData, Settings, ComparableItem, Reflection } from "@/lib/types";
import {
  loadAppData,
  saveSettings,
  saveComparableItems,
  saveReflection,
  resetAppData,
} from "@/lib/storage";

export function useAppData() {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    setData(loadAppData());
  }, []);

  const updateSettings = useCallback((settings: Settings) => {
    saveSettings(settings);
    setData((prev) => prev ? { ...prev, settings } : prev);
  }, []);

  const updateComparableItems = useCallback((items: ComparableItem[]) => {
    saveComparableItems(items);
    setData((prev) => prev ? { ...prev, comparableItems: items } : prev);
  }, []);

  const addReflection = useCallback((reflection: Reflection) => {
    saveReflection(reflection);
    setData((prev) => {
      if (!prev) return prev;
      const existing = prev.reflections.findIndex((r) => r.id === reflection.id);
      const reflections = [...prev.reflections];
      if (existing >= 0) {
        reflections[existing] = reflection;
      } else {
        reflections.unshift(reflection);
      }
      return { ...prev, reflections };
    });
  }, []);

  const reset = useCallback(() => {
    resetAppData();
    setData(loadAppData());
  }, []);

  return { data, updateSettings, updateComparableItems, addReflection, reset };
}
