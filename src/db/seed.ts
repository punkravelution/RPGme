import { db } from "./index";
import type { Skill } from "./index";

/**
 * Pre-seed skills on first launch.
 * Only inserts if the skills table is empty.
 */
export async function seedSkills(): Promise<void> {
  const count = await db.skills.count();
  if (count > 0) return;

  const skills: Skill[] = [
    // Strength
    {
      id: "pushups",
      name: "Push-ups",
      attributeId: "strength",
      metricName: "Repetitions",
      metricUnit: "reps",
      direction: "higher_is_better",
    },
    {
      id: "squats",
      name: "Squats",
      attributeId: "strength",
      metricName: "Repetitions",
      metricUnit: "reps",
      direction: "higher_is_better",
    },

    // Agility
    {
      id: "sprint100m",
      name: "100m Sprint",
      attributeId: "agility",
      metricName: "Time",
      metricUnit: "sec",
      direction: "lower_is_better",
    },
    {
      id: "jumprope",
      name: "Jump Rope Speed",
      attributeId: "agility",
      metricName: "Jumps per minute",
      metricUnit: "jpm",
      direction: "higher_is_better",
    },

    // Intelligence
    {
      id: "reading_speed",
      name: "Reading Speed",
      attributeId: "intelligence",
      metricName: "Words per minute",
      metricUnit: "wpm",
      direction: "higher_is_better",
    },
    {
      id: "books_read",
      name: "Books Read",
      attributeId: "intelligence",
      metricName: "Book count",
      metricUnit: "books",
      direction: "higher_is_better",
    },
  ];

  await db.skills.bulkAdd(skills);
}
