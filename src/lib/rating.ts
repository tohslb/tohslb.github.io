import type { Tier } from '../types/leaderboard';

/**
 * Tower of Hell Skill Leaderboard (ToHSLB) Rating Formula (/10)
 *
 * Weights (max 10.00 at 10 / 10 / 10):
 *   - Base:          0.40 (4%)
 *   - Speed:         0.50 * speed (50%, linear)
 *   - Consistency:   4.10 / (1 + exp(-1.25 * (consistency - 4.7))) (41%, sigmoid)
 *   - Transitioning: 0.50 / (1 + exp(-1.25 * (transitioning - 4.7))) (5%, sigmoid)
 */
export function calculateRawRating(
  speed: number | null,
  consistency: number | null,
  transitioning: number | null
): number | null {
  if (speed === null || consistency === null || transitioning === null) {
    return null;
  }

  const raw =
    0.4 +
    0.5 * speed +
    4.1 / (1 + Math.exp(-1.25 * (consistency - 4.7))) +
    0.5 / (1 + Math.exp(-1.25 * (transitioning - 4.7)));

  return Math.min(10, Math.max(0, raw));
}

export function calculateRating(
  speed: number | null,
  consistency: number | null,
  transitioning: number | null
): number | null {
  const raw = calculateRawRating(speed, consistency, transitioning);
  if (raw === null) return null;
  return Math.round(raw * 100) / 100;
}

export function getTierForRank(rankNo: number): Tier {
  if (rankNo <= 5) return 'Celestial';
  if (rankNo <= 10) return 'Mythical';
  if (rankNo <= 15) return 'Champion';
  if (rankNo <= 20) return 'Diamond';
  if (rankNo <= 25) return 'Gold';
  if (rankNo <= 30) return 'Silver';
  return 'Bronze';
}
