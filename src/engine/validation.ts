/** Min/max validation boundaries per skill */
export interface SkillValidation {
  min: number;
  max: number;
}

const SKILL_VALIDATION: Record<string, SkillValidation> = {
  pushups:       { min: 1,  max: 500 },
  squats:        { min: 1,  max: 500 },
  sprint100m:    { min: 5,  max: 60 },
  jumprope:      { min: 10, max: 300 },
  reading_speed: { min: 50, max: 2000 },
  books_read:    { min: 1,  max: 1000 },
};

/** Default fallback if skill has no specific validation */
const DEFAULT_VALIDATION: SkillValidation = { min: 0.01, max: 99999 };

export function getValidation(skillId: string): SkillValidation {
  return SKILL_VALIDATION[skillId] ?? DEFAULT_VALIDATION;
}

export function validateValue(
  skillId: string,
  value: number,
): { valid: true } | { valid: false; message: string } {
  const { min, max } = getValidation(skillId);

  if (isNaN(value) || value < min || value > max) {
    return {
      valid: false,
      message: `Value must be between ${min} and ${max}`,
    };
  }

  return { valid: true };
}
