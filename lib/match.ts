type Band = 'A' | 'B' | 'C' | 'D' | 'E';

const bandIdx: Record<Band, number> = { A: 4, B: 3, C: 2, D: 1, E: 0 };

export const bandDistance = (a: Band, b: Band): number => {
  return Math.abs(bandIdx[a] - bandIdx[b]);
};

/**
 * Check if two bands pass the popularity gate
 * @param meBand - Current user's band
 * @param otherBand - Other user's band
 * @param exploration - Whether exploration mode is enabled (10% chance)
 * @returns True if bands are same/adjacent or exploration is enabled
 */
export function passPopularityGate(
  meBand: Band,
  otherBand: Band,
  exploration = false
): boolean {
  if (exploration) return true;
  return bandDistance(meBand, otherBand) <= 1; // same or adjacent
}

/**
 * Calculate popularity penalty for score differences
 * @param meScore - Current user's popularity score
 * @param otherScore - Other user's popularity score
 * @param w6 - Weight factor (default 0.7)
 * @param tol - Tolerance threshold (default 10)
 * @returns Penalty value
 */
export function popularityPenalty(
  meScore: number,
  otherScore: number,
  w6 = 0.7,
  tol = 10
): number {
  const gap = Math.max(0, Math.abs(meScore - otherScore) - tol);
  return (w6 * gap) / 100; // small smooth penalty
}

/**
 * Apply popularity penalty to base score
 */
export function finalRank(
  base: number,
  meScore: number,
  otherScore: number
): number {
  return base - popularityPenalty(meScore, otherScore);
}

