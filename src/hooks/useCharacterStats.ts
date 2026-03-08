import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db";
import type { Skill, LogEvent } from "../db";
import { ATTRIBUTES, type AttributeConfig } from "../engine/attributes";
import { calculateSkillXp, attributeLevel, characterLevel } from "../engine/xp";

/* ───────── Types ───────── */

export interface SkillStat {
  skill: Skill;
  totalXp: number;
  level: number;
  bestValue: number | null;
}

export interface AttributeStat {
  config: AttributeConfig;
  level: number;
  skillStats: SkillStat[];
}

export interface CharacterStats {
  attributes: AttributeStat[];
  characterLevel: number;
}

/* ───────── Hook ───────── */

/**
 * Computes all skill/attribute/character stats from LogEvents.
 * Reactively updates via Dexie live queries.
 */
export function useCharacterStats(): CharacterStats | undefined {
  return useLiveQuery(async () => {
    const skills = await db.skills.toArray();
    const events = await db.logEvents.orderBy("date").toArray();

    // Group events by skillId
    const eventsBySkill = new Map<string, LogEvent[]>();
    for (const e of events) {
      const arr = eventsBySkill.get(e.skillId) ?? [];
      arr.push(e);
      eventsBySkill.set(e.skillId, arr);
    }

    // Build skill map
    const skillMap = new Map<string, Skill>();
    for (const s of skills) {
      skillMap.set(s.id, s);
    }

    // Calculate per-attribute stats
    const attrLevels: number[] = [];
    const attributes: AttributeStat[] = ATTRIBUTES.map((attr) => {
      const skillStats: SkillStat[] = attr.skillIds
        .map((sid) => {
          const skill = skillMap.get(sid);
          if (!skill) return null;
          const skillEvents = eventsBySkill.get(sid) ?? [];
          const xpResult = calculateSkillXp(skillEvents, skill.direction);
          return {
            skill,
            totalXp: xpResult.totalXp,
            level: xpResult.level,
            bestValue: xpResult.bestValue,
          };
        })
        .filter((s): s is SkillStat => s !== null);

      const level = attributeLevel(skillStats.map((s) => s.level));
      attrLevels.push(level);

      return { config: attr, level, skillStats };
    });

    return {
      attributes,
      characterLevel: characterLevel(attrLevels),
    };
  });
}
