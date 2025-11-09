/**
 * Sigmoid function for popularity score smoothing
 */
export const sigmoid = (z: number): number => {
  return 1 / (1 + Math.exp(-z));
};

/**
 * Compute popularity score from raw activity count
 * @param raw - Raw popularity (requests90d + completed90d)
 * @param mu - Mean parameter (default 20)
 * @param s - Scale parameter (default 10)
 * @returns Score from 0-100
 */
export function computePopScore(raw: number, mu = 20, s = 10): number {
  return Math.round(100 * sigmoid((raw - mu) / s));
}

/**
 * Get popularity band from score
 */
export function bandOf(score: number): 'A' | 'B' | 'C' | 'D' | 'E' {
  if (score >= 80) return 'A';
  if (score >= 60) return 'B';
  if (score >= 40) return 'C';
  if (score >= 20) return 'D';
  return 'E';
}

