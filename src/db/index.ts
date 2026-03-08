import Dexie, { type EntityTable } from "dexie";

/* ───────── Entity types ───────── */

export interface Character {
  id: string;
  name: string;
  age: number;
  height: number; // cm
  weight: number; // kg
  createdAt: string; // ISO date
}

export type MetricDirection = "higher_is_better" | "lower_is_better";

export interface Skill {
  id: string;
  name: string;
  attributeId: string;
  metricName: string;
  metricUnit: string;
  direction: MetricDirection;
}

export interface LogEvent {
  id: string;
  skillId: string;
  value: number;
  date: string; // ISO date-time
}

/* ───────── Database ───────── */

class LifeRpgDB extends Dexie {
  characters!: EntityTable<Character, "id">;
  skills!: EntityTable<Skill, "id">;
  logEvents!: EntityTable<LogEvent, "id">;

  constructor() {
    super("LifeRpgDB");

    this.version(1).stores({
      characters: "id",
      skills: "id, attributeId",
      logEvents: "id, skillId, date",
    });
  }
}

export const db = new LifeRpgDB();
