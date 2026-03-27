// Vehicle repair cost matrix for Ghana's 2026 market
// All costs in GH₵ (Ghana Cedis)

export interface RepairCostEntry {
  component: string;
  minorRepair: [number, number];
  majorRepair: [number, number];
  fullReplace: [number, number];
}

export const repairCostMatrix: RepairCostEntry[] = [
  {
    component: 'Front bumper',
    minorRepair: [800, 1500],
    majorRepair: [1500, 2500],
    fullReplace: [2200, 4500],
  },
  {
    component: 'Rear bumper',
    minorRepair: [600, 1200],
    majorRepair: [1200, 2200],
    fullReplace: [2000, 4000],
  },
  {
    component: 'Bonnet/hood',
    minorRepair: [1000, 2000],
    majorRepair: [2000, 3500],
    fullReplace: [3000, 6000],
  },
  {
    component: 'Boot/trunk lid',
    minorRepair: [800, 1500],
    majorRepair: [1500, 2800],
    fullReplace: [2500, 5000],
  },
  {
    component: 'Front door',
    minorRepair: [1200, 2000],
    majorRepair: [2000, 3500],
    fullReplace: [3500, 7000],
  },
  {
    component: 'Rear door',
    minorRepair: [1000, 1800],
    majorRepair: [1800, 3000],
    fullReplace: [3000, 6000],
  },
  {
    component: 'Windscreen',
    minorRepair: [0, 0],
    majorRepair: [0, 0],
    fullReplace: [1500, 4000],
  },
  {
    component: 'Headlight',
    minorRepair: [300, 600],
    majorRepair: [0, 0],
    fullReplace: [800, 3500],
  },
  {
    component: 'Tail light',
    minorRepair: [200, 400],
    majorRepair: [0, 0],
    fullReplace: [500, 2000],
  },
  {
    component: 'Side mirror',
    minorRepair: [200, 400],
    majorRepair: [0, 0],
    fullReplace: [600, 2500],
  },
  {
    component: 'Quarter panel',
    minorRepair: [800, 1500],
    majorRepair: [1500, 3000],
    fullReplace: [3000, 5500],
  },
  {
    component: 'Fender',
    minorRepair: [600, 1200],
    majorRepair: [1200, 2500],
    fullReplace: [2000, 4500],
  },
  {
    component: 'Chassis/frame alignment',
    minorRepair: [0, 0],
    majorRepair: [800, 2000],
    fullReplace: [2000, 5000],
  },
  {
    component: 'Full respray (one panel)',
    minorRepair: [500, 1200],
    majorRepair: [0, 0],
    fullReplace: [0, 0],
  },
  {
    component: 'Full respray (complete)',
    minorRepair: [0, 0],
    majorRepair: [0, 0],
    fullReplace: [4000, 12000],
  },
];

/**
 * Tier-based cost multipliers.
 * Economy vehicles use base pricing, mid-range gets a 1.3x multiplier,
 * and premium vehicles cost 2.5x the base repair rate.
 */
export const tierMultipliers: Record<string, number> = {
  economy: 1,
  'mid-range': 1.3,
  premium: 2.5,
};

type Severity = 'minor' | 'moderate' | 'severe';

/**
 * Calculates a realistic repair cost for a given component, severity, and vehicle tier.
 *
 * Severity mapping:
 * - 'minor' uses the minorRepair range (falls back to majorRepair if unavailable)
 * - 'moderate' uses the majorRepair range (falls back to minorRepair or fullReplace)
 * - 'severe' uses the fullReplace range (falls back to majorRepair)
 *
 * Returns a random value within the appropriate range, multiplied by the tier factor.
 */
export function getRepairCost(
  component: string,
  severity: Severity,
  tier: string
): number {
  const entry = repairCostMatrix.find(
    (item) => item.component.toLowerCase() === component.toLowerCase()
  );

  if (!entry) {
    // Fallback: return a reasonable default cost
    const baseCost = severity === 'minor' ? 800 : severity === 'moderate' ? 2000 : 4000;
    const multiplier = tierMultipliers[tier] ?? 1;
    return Math.round(baseCost * multiplier);
  }

  const severityMap: Record<Severity, [number, number][]> = {
    minor: [entry.minorRepair, entry.majorRepair, entry.fullReplace],
    moderate: [entry.majorRepair, entry.minorRepair, entry.fullReplace],
    severe: [entry.fullReplace, entry.majorRepair, entry.minorRepair],
  };

  // Find the first non-zero range for the given severity
  const candidates = severityMap[severity];
  let range: [number, number] = [0, 0];

  for (const candidate of candidates) {
    if (candidate[0] > 0 || candidate[1] > 0) {
      range = candidate;
      break;
    }
  }

  // If all ranges are zero (shouldn't happen with valid data), use a default
  if (range[0] === 0 && range[1] === 0) {
    range = [500, 2000];
  }

  const [min, max] = range;
  const baseCost = min + Math.random() * (max - min);
  const multiplier = tierMultipliers[tier] ?? 1;

  return Math.round(baseCost * multiplier);
}
