// Damage assessment engine — simulates computer vision analysis of vehicle damage

import { type Claim } from './claimGenerator';
import { getRepairCost } from '../data/repairCosts';

// ── Interfaces ──────────────────────────────────────────────────────────────

export interface DamageZonePosition {
  x: number;      // percentage (0-100) from left
  y: number;      // percentage (0-100) from top
  width: number;  // percentage width
  height: number; // percentage height
}

export interface DamageZone {
  id: string;
  component: string;
  damageType: string;
  severity: 'minor' | 'moderate' | 'severe';
  action: 'repair' | 'replace';
  estimatedCost: number;
  confidence: number;
  position: DamageZonePosition;
}

export interface DamageAssessment {
  zones: DamageZone[];
  totalEstimate: number;
  claimedAmount: number;
  variance: number;
  variancePercent: number;
  overallSeverity: string;
  marketComparison: {
    quotes: number;
    region: string;
    range: [number, number];
  };
  assessmentTime: string;
}

// ── Damage zone templates ───────────────────────────────────────────────────

interface DamageTemplate {
  component: string;
  repairCostComponent: string; // key for repairCosts lookup
  damageType: string;
  severity: 'minor' | 'moderate' | 'severe';
  action: 'repair' | 'replace';
  position: DamageZonePosition;
}

// Templates grouped by collision type (side-view vehicle diagram positions)
const rearEndTemplates: DamageTemplate[] = [
  {
    component: 'Rear bumper',
    repairCostComponent: 'Rear bumper',
    damageType: 'Cracked, deformed',
    severity: 'severe',
    action: 'replace',
    position: { x: 78, y: 55, width: 14, height: 18 },
  },
  {
    component: 'Boot/trunk lid',
    repairCostComponent: 'Boot/trunk lid',
    damageType: 'Dent, paint damage',
    severity: 'moderate',
    action: 'repair',
    position: { x: 72, y: 28, width: 16, height: 22 },
  },
  {
    component: 'Tail light (L)',
    repairCostComponent: 'Tail light',
    damageType: 'Shattered',
    severity: 'severe',
    action: 'replace',
    position: { x: 85, y: 38, width: 8, height: 10 },
  },
  {
    component: 'Quarter panel (L)',
    repairCostComponent: 'Quarter panel',
    damageType: 'Scratch, paint damage',
    severity: 'minor',
    action: 'repair',
    position: { x: 65, y: 42, width: 12, height: 20 },
  },
  {
    component: 'Rear chassis',
    repairCostComponent: 'Chassis/frame alignment',
    damageType: 'Alignment check needed',
    severity: 'minor',
    action: 'repair',
    position: { x: 70, y: 70, width: 20, height: 12 },
  },
  {
    component: 'Tail light (R)',
    repairCostComponent: 'Tail light',
    damageType: 'Cracked lens',
    severity: 'moderate',
    action: 'replace',
    position: { x: 85, y: 50, width: 8, height: 10 },
  },
];

const frontEndTemplates: DamageTemplate[] = [
  {
    component: 'Front bumper',
    repairCostComponent: 'Front bumper',
    damageType: 'Cracked, crushed',
    severity: 'severe',
    action: 'replace',
    position: { x: 5, y: 55, width: 14, height: 18 },
  },
  {
    component: 'Bonnet/hood',
    repairCostComponent: 'Bonnet/hood',
    damageType: 'Buckled, creased',
    severity: 'moderate',
    action: 'repair',
    position: { x: 10, y: 22, width: 22, height: 25 },
  },
  {
    component: 'Headlight (L)',
    repairCostComponent: 'Headlight',
    damageType: 'Shattered',
    severity: 'severe',
    action: 'replace',
    position: { x: 4, y: 35, width: 8, height: 12 },
  },
  {
    component: 'Fender (L)',
    repairCostComponent: 'Fender',
    damageType: 'Dent, paint damage',
    severity: 'moderate',
    action: 'repair',
    position: { x: 14, y: 38, width: 10, height: 18 },
  },
  {
    component: 'Windscreen',
    repairCostComponent: 'Windscreen',
    damageType: 'Cracked from impact',
    severity: 'severe',
    action: 'replace',
    position: { x: 28, y: 12, width: 18, height: 22 },
  },
];

const sideImpactTemplates: DamageTemplate[] = [
  {
    component: 'Front door',
    repairCostComponent: 'Front door',
    damageType: 'Deep dent, paint damage',
    severity: 'severe',
    action: 'replace',
    position: { x: 30, y: 30, width: 16, height: 30 },
  },
  {
    component: 'Rear door',
    repairCostComponent: 'Rear door',
    damageType: 'Dent, crease',
    severity: 'moderate',
    action: 'repair',
    position: { x: 48, y: 30, width: 14, height: 30 },
  },
  {
    component: 'Side mirror',
    repairCostComponent: 'Side mirror',
    damageType: 'Broken off',
    severity: 'severe',
    action: 'replace',
    position: { x: 28, y: 28, width: 6, height: 8 },
  },
  {
    component: 'Quarter panel',
    repairCostComponent: 'Quarter panel',
    damageType: 'Scratch, minor dent',
    severity: 'minor',
    action: 'repair',
    position: { x: 62, y: 35, width: 12, height: 22 },
  },
  {
    component: 'Fender',
    repairCostComponent: 'Fender',
    damageType: 'Pushed inward',
    severity: 'moderate',
    action: 'repair',
    position: { x: 18, y: 38, width: 10, height: 18 },
  },
];

const genericTemplates: DamageTemplate[] = [
  {
    component: 'Body panel',
    repairCostComponent: 'Quarter panel',
    damageType: 'Dent, scratch',
    severity: 'moderate',
    action: 'repair',
    position: { x: 40, y: 40, width: 15, height: 20 },
  },
  {
    component: 'Bumper',
    repairCostComponent: 'Front bumper',
    damageType: 'Cracked',
    severity: 'moderate',
    action: 'replace',
    position: { x: 8, y: 55, width: 14, height: 16 },
  },
  {
    component: 'Full respray (one panel)',
    repairCostComponent: 'Full respray (one panel)',
    damageType: 'Paint damage',
    severity: 'minor',
    action: 'repair',
    position: { x: 50, y: 35, width: 12, height: 18 },
  },
];

// ── Helpers ─────────────────────────────────────────────────────────────────

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getTemplatesForIncident(incidentType: string): DamageTemplate[] {
  switch (incidentType) {
    case 'Rear-end collision':
      return rearEndTemplates;
    case 'Front-end collision':
      return frontEndTemplates;
    case 'Side-impact collision':
      return sideImpactTemplates;
    default:
      return genericTemplates;
  }
}

function determineOverallSeverity(zones: DamageZone[]): string {
  const severeCount = zones.filter((z) => z.severity === 'severe').length;
  const moderateCount = zones.filter((z) => z.severity === 'moderate').length;

  if (severeCount >= 3) return 'Severe';
  if (severeCount >= 2) return 'Moderate-Severe';
  if (severeCount >= 1 || moderateCount >= 2) return 'Moderate';
  return 'Minor';
}

// ── Main assessor ───────────────────────────────────────────────────────────

/**
 * Simulates AI-powered vehicle damage assessment via computer vision.
 * Generates 3-6 damage zones with costs calculated from the repair cost matrix,
 * then compares the AI total against the claimed amount.
 */
export function assessDamage(claim: Claim): DamageAssessment {
  const tier = claim.vehicle?.tier || 'mid-range';
  const incidentType = claim.incident.type;
  const templates = getTemplatesForIncident(incidentType);

  // Select 3-6 zones from the templates
  const zoneCount = Math.min(templates.length, 3 + Math.floor(Math.random() * 4)); // 3-6
  const selectedTemplates = shuffle(templates).slice(0, zoneCount);

  const zones: DamageZone[] = selectedTemplates.map((template, index) => {
    const cost = getRepairCost(template.repairCostComponent, template.severity, tier);
    return {
      id: `zone-${index + 1}`,
      component: template.component,
      damageType: template.damageType,
      severity: template.severity,
      action: template.action,
      estimatedCost: cost,
      confidence: parseFloat((88 + Math.random() * 10).toFixed(1)), // 88-98%
      position: template.position,
    };
  });

  const totalEstimate = zones.reduce((sum, z) => sum + z.estimatedCost, 0);
  const claimedAmount = claim.claimAmount;
  const variance = claimedAmount - totalEstimate;
  const variancePercent = parseFloat(((variance / claimedAmount) * 100).toFixed(1));

  // Market comparison — simulate cross-referencing repair quotes
  const quoteCount = 500 + Math.floor(Math.random() * 800); // 500-1300
  const regionNames = ['Greater Accra', 'Ashanti', 'Western', 'Central'];
  const region = claim.incident.area.includes('Accra')
    ? 'Greater Accra'
    : claim.incident.area.includes('Kumasi') || claim.incident.area.includes('Ashanti')
      ? 'Ashanti'
      : pick(regionNames);

  const marginLow = 0.85 + Math.random() * 0.05;  // 85-90% of estimate
  const marginHigh = 1.05 + Math.random() * 0.1;   // 105-115% of estimate
  const rangeLow = Math.round(totalEstimate * marginLow);
  const rangeHigh = Math.round(totalEstimate * marginHigh);

  const assessmentSeconds = parseFloat((3 + Math.random() * 3).toFixed(1)); // 3-6s

  return {
    zones,
    totalEstimate,
    claimedAmount,
    variance,
    variancePercent,
    overallSeverity: determineOverallSeverity(zones),
    marketComparison: {
      quotes: quoteCount,
      region,
      range: [rangeLow, rangeHigh],
    },
    assessmentTime: `${assessmentSeconds} seconds`,
  };
}
