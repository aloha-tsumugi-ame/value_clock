"use client";

import { useState, useEffect, useRef } from "react";
import { Settings } from "@/lib/types";
import {
  getElapsedWorkingMinutesToday,
  calculateTodayAmount,
  getDayProgressPercent,
  getRemainingWorkMinutes,
  calculateDailyRate,
  calculateHourlyRate,
  calculateMinuteRate,
  getNextMilestone,
} from "@/lib/calculations";
import { getReachedMilestone, Milestone } from "@/lib/milestones";

export type ClockState = {
  now: Date;
  elapsedMinutes: number;
  todayAmount: number;
  progressPercent: number;
  remainingMinutes: number;
  dailyRate: number;
  hourlyRate: number;
  minuteRate: number;
  nextMilestone: number | null;
  reachedMilestone: Milestone | null;
};

export function useClock(settings: Settings | null): ClockState {
  const [now, setNow] = useState<Date>(new Date());
  const [reachedMilestone, setReachedMilestone] = useState<Milestone | null>(null);
  const prevAmountRef = useRef<number>(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!settings) {
    return {
      now,
      elapsedMinutes: 0,
      todayAmount: 0,
      progressPercent: 0,
      remainingMinutes: 0,
      dailyRate: 0,
      hourlyRate: 0,
      minuteRate: 0,
      nextMilestone: null,
      reachedMilestone: null,
    };
  }

  const elapsedMinutes = getElapsedWorkingMinutesToday(now, settings);
  const todayAmount = calculateTodayAmount(elapsedMinutes, settings);
  const progressPercent = getDayProgressPercent(elapsedMinutes, settings);
  const remainingMinutes = getRemainingWorkMinutes(elapsedMinutes, settings);
  const dailyRate = calculateDailyRate(settings);
  const hourlyRate = calculateHourlyRate(settings);
  const minuteRate = calculateMinuteRate(settings);
  const nextMilestone = getNextMilestone(todayAmount);

  const prevAmount = prevAmountRef.current;
  const newlyReached = getReachedMilestone(prevAmount, todayAmount);
  if (newlyReached && newlyReached !== reachedMilestone) {
    prevAmountRef.current = todayAmount;
    // We use a timeout to avoid state updates during render
    setTimeout(() => setReachedMilestone(newlyReached), 0);
  } else {
    prevAmountRef.current = todayAmount;
  }

  return {
    now,
    elapsedMinutes,
    todayAmount,
    progressPercent,
    remainingMinutes,
    dailyRate,
    hourlyRate,
    minuteRate,
    nextMilestone,
    reachedMilestone,
  };
}
