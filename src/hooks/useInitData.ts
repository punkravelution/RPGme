import { useEffect, useState } from "react";
import { seedSkills } from "../db/seed";

/**
 * Runs seed initialization once on app mount.
 * Returns true when seeding is complete.
 */
export function useInitData(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    seedSkills().then(() => setReady(true));
  }, []);

  return ready;
}
