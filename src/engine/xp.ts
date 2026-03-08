import type { LogEvent, MetricDirection } from "../db";

/* ───────── Constants ───────── */

const BASE_XP = 10;
const PROGRESS_XP_MULTIPLIER = 100;

/* ───────── Leveling curve ───────── */

/**
 * XP thresholds for each level.
 * Level N requires XP_THRESHOLDS[N] total XP.
 * Progressive curve: each level needs more XP.
 */
const XP_THRESHOLDS: number[] = [
  0, //  Level 1 (starting level)
  100, //  Level 2
  250, //  Level 3
  450, //  Level 4
  700, //  Level 5
  1000, //  Level 6
  1400, //  Level 7
  1900, //  Level 8
  2500, //  Level 9
  3200, //  Level 10
];

export function levelFromXp(totalXp: number): number {
  let level = 1;
  for (let i = 1; i < XP_THRESHOLDS.length; i++) {
    if (totalXp >= XP_THRESHOLDS[i]!) {
      level = i + 1;
    } else {
      break;
    }
  }
  return level;
}

/** XP needed to reach the next level; 0 if max */
export function xpToNextLevel(totalXp: number): number {
  const level = levelFromXp(totalXp);
  if (level >= XP_THRESHOLDS.length) return 0;
  return XP_THRESHOLDS[level]! - totalXp;
}

/** XP required for the current level boundary */
export function xpForCurrentLevel(totalXp: number): {
  currentThreshold: number;
  nextThreshold: number;
} {
  const level = levelFromXp(totalXp);
  const currentThreshold = XP_THRESHOLDS[level - 1] ?? 0;
  const nextThreshold = XP_THRESHOLDS[level] ?? currentThreshold;
  return { currentThreshold, nextThreshold };
}

/* ───────── XP Calculation ───────── */

export interface SkillXpResult {
  totalXp: number;
  level: number;
  bestValue: number | null;
}

/**
 * Calculate total XP for a skill from its log events.
 * Events MUST be sorted by date ascending.
 */
export function calculateSkillXp(
  events: LogEvent[],
  direction: MetricDirection,
): SkillXpResult {
  if (events.length === 0) {
    return { totalXp: 0, level: 1, bestValue: null };
  }

  let totalXp = 0;
  let best: number | null = null;

  const isBetter = (value: number, current: number): boolean =>
    direction === "higher_is_better" ? value > current : value < current;

  for (const event of events) {
    // Base XP — always awarded
    totalXp += BASE_XP;

    // Progress XP — only when personal best is beaten
    if (best === null) {
      best = event.value;
    } else if (isBetter(event.value, best)) {
      const improvement =
        direction === "higher_is_better"
          ? (event.value - best) / best
          : (best - event.value) / best;

      totalXp += Math.round(improvement * PROGRESS_XP_MULTIPLIER);
      best = event.value;
    }
  }

  return {
    totalXp,
    level: levelFromXp(totalXp),
    bestValue: best,
  };
}

/* ───────── Attribute & Character Level ───────── */

/** Attribute level = floor(average of skill levels) */
export function attributeLevel(skillLevels: number[]): number {
  if (skillLevels.length === 0) return 1;
  const sum = skillLevels.reduce((a, b) => a + b, 0);
  return Math.floor(sum / skillLevels.length);
}

/** Character level = floor(average of attribute levels) */
export function characterLevel(attrLevels: number[]): number {
  if (attrLevels.length === 0) return 1;
  const sum = attrLevels.reduce((a, b) => a + b, 0);
  return Math.floor(sum / attrLevels.length);
}
