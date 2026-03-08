export interface AttributeConfig {
  id: string;
  name: string;
  skillIds: string[];
}

/**
 * Attribute definitions for v0.1.
 * These are config, not stored in DB.
 */
export const ATTRIBUTES: AttributeConfig[] = [
  {
    id: "strength",
    name: "Strength",
    skillIds: ["pushups", "squats"],
  },
  {
    id: "agility",
    name: "Agility",
    skillIds: ["sprint100m", "jumprope"],
  },
  {
    id: "intelligence",
    name: "Intelligence",
    skillIds: ["reading_speed", "books_read"],
  },
];
