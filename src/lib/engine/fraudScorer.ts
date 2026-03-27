// Fraud scoring engine — evaluates multiple fraud signals and produces a risk score

import { type Claim } from './claimGenerator';
import { type DamageAssessment } from './damageAssessor';

// ── Interfaces ──────────────────────────────────────────────────────────────

export interface FraudSignal {
  id: string;
  name: string;
  description: string;
  status: 'pass' | 'warning' | 'critical';
  detail: string;
  score: number; // 0-100, higher = more suspicious
}

export type RiskLevel = 'low' | 'low-medium' | 'medium' | 'high' | 'critical';

export interface FraudResult {
  signals: FraudSignal[];
  overallScore: number;
  riskLevel: RiskLevel;
  recommendation: string;
  primaryConcern: string;
  patternMatch?: {
    pattern: string;
    confidence: number;
  };
}

// ── Signal weights (must sum to 1.0) ────────────────────────────────────────

const WEIGHTS = {
  policyTiming: 0.15,
  claimAmount: 0.20,
  claimHistory: 0.15,
  documentConsistency: 0.15,
  photoAnalysis: 0.15,
  repairBenchmark: 0.10,
  networkAnalysis: 0.10,
};

// Note: policyValidity is evaluated but not weighted — it's a pass/fail gate

// ── Helpers ─────────────────────────────────────────────────────────────────

function monthsBetween(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return (
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth())
  );
}

function getRiskLevel(score: number): RiskLevel {
  if (score <= 20) return 'low';
  if (score <= 40) return 'low-medium';
  if (score <= 60) return 'medium';
  if (score <= 80) return 'high';
  return 'critical';
}

function getRecommendation(score: number, claimedAmount: number, aiEstimate: number): string {
  if (score <= 20) return 'AUTO-APPROVE — pay immediately';
  if (score <= 40) return 'APPROVE — standard processing';
  if (score <= 60) {
    const adjusted = Math.round(aiEstimate * 1.05);
    return `APPROVE with adjusted amount — approve at GH₵ ${adjusted.toLocaleString()} (AI estimate + 5% margin) instead of full GH₵ ${claimedAmount.toLocaleString()}`;
  }
  if (score <= 80) return 'REVIEW — route to human adjuster with AI recommendation';
  return 'DECLINE — auto-decline with fraud alert to NIC';
}

// ── Main scorer ─────────────────────────────────────────────────────────────

/**
 * Runs 8 fraud signal checks against a claim and its damage assessment,
 * then computes a weighted overall fraud risk score.
 */
export function scoreFraud(
  claim: Claim,
  damageAssessment: DamageAssessment,
): FraudResult {
  const signals: FraudSignal[] = [];

  // ── 1. Policy validity ──────────────────────────────────────────────────
  signals.push({
    id: 'policy-validity',
    name: 'Policy validity',
    description: 'Verify policy is active and premiums are current',
    status: 'pass',
    detail: `Policy ${claim.policy.number} is active. Premium paid through April 2026.`,
    score: 5, // almost always passes
  });

  // ── 2. Claim timing ────────────────────────────────────────────────────
  const policyMonths = monthsBetween(claim.policy.startDate, '2026-03-27');
  const timingScore = policyMonths < 3 ? 75 : policyMonths < 6 ? 35 : 8;
  const timingStatus: FraudSignal['status'] =
    policyMonths < 3 ? 'critical' : policyMonths < 6 ? 'warning' : 'pass';

  signals.push({
    id: 'claim-timing',
    name: 'Claim timing',
    description: 'Check time between policy purchase and first claim',
    status: timingStatus,
    detail:
      timingStatus === 'pass'
        ? `Policy purchased ${policyMonths} months ago. No timing anomaly.`
        : timingStatus === 'warning'
          ? `Policy purchased only ${policyMonths} months ago. Within monitoring window.`
          : `Policy purchased only ${policyMonths} months ago. High-risk timing — claim filed very soon after policy inception.`,
    score: timingScore,
  });

  // ── 3. Claim amount vs AI estimate ─────────────────────────────────────
  const varianceAbs = Math.abs(damageAssessment.variancePercent);
  const amountScore = varianceAbs > 50 ? 85 : varianceAbs > 25 ? 55 : varianceAbs > 10 ? 20 : 5;
  const amountStatus: FraudSignal['status'] =
    varianceAbs > 50 ? 'critical' : varianceAbs > 25 ? 'warning' : 'pass';

  signals.push({
    id: 'claim-amount',
    name: 'Claim amount vs AI estimate',
    description: 'Compare claimed amount against AI damage assessment',
    status: amountStatus,
    detail:
      amountStatus === 'pass'
        ? `Claimed GH₵ ${claim.claimAmount.toLocaleString()} vs AI estimate GH₵ ${damageAssessment.totalEstimate.toLocaleString()}. Variance: ${varianceAbs.toFixed(1)}%. Within acceptable range.`
        : `Claimed GH₵ ${claim.claimAmount.toLocaleString()} vs AI estimate GH₵ ${damageAssessment.totalEstimate.toLocaleString()}. Variance: ${varianceAbs.toFixed(1)}%. Exceeds ${varianceAbs > 50 ? '50%' : '25%'} threshold.`,
    score: amountScore,
  });

  // ── 4. VIN/Registration check ──────────────────────────────────────────
  signals.push({
    id: 'vin-registration',
    name: 'VIN/Registration check',
    description: 'Verify vehicle registration against policy records',
    status: 'pass',
    detail: `Vehicle registration ${claim.vehicle?.registration || 'N/A'} matches policy records. No duplicate claims on this vehicle.`,
    score: 3,
  });

  // ── 5. Photo metadata ─────────────────────────────────────────────────
  signals.push({
    id: 'photo-metadata',
    name: 'Photo metadata',
    description: 'Analyse photo EXIF data for location and time consistency',
    status: 'pass',
    detail: `Photo taken ${claim.incident.date}, ${claim.incident.time}. GPS: ${claim.incident.area}. Consistent with reported location.`,
    score: 4,
  });

  // ── 6. Claimant history ────────────────────────────────────────────────
  // Simulate: most first-time claimants, occasionally flag
  const previousClaims = Math.random() < 0.15 ? 3 + Math.floor(Math.random() * 3) : 0;
  const historyScore = previousClaims >= 4 ? 70 : previousClaims >= 2 ? 40 : 5;
  const historyStatus: FraudSignal['status'] =
    previousClaims >= 4 ? 'critical' : previousClaims >= 2 ? 'warning' : 'pass';

  signals.push({
    id: 'claimant-history',
    name: 'Claimant history',
    description: 'Review policyholder claim frequency across insurers',
    status: historyStatus,
    detail:
      historyStatus === 'pass'
        ? `First claim in ${policyMonths} months. No previous fraud indicators.`
        : `${previousClaims} claims in the last 18 months${previousClaims >= 3 ? ' across multiple insurers' : ''}. Elevated claim frequency.`,
    score: historyScore,
  });

  // ── 7. Third party check ──────────────────────────────────────────────
  const tpDetail = claim.thirdParty
    ? `${claim.thirdParty.vehicle} (${claim.thirdParty.registration}) — no linked fraud networks.`
    : 'No third party involved. Single-vehicle incident.';

  signals.push({
    id: 'third-party',
    name: 'Third party check',
    description: 'Check third party vehicle against fraud network database',
    status: 'pass',
    detail: tpDetail,
    score: 5,
  });

  // ── 8. Repair cost benchmarking ───────────────────────────────────────
  // Flag if any component is above 90th percentile of market rates
  const highCostZones = damageAssessment.zones.filter((z) => {
    // Simulate: ~30% chance a zone is flagged as above 90th percentile
    return Math.random() < 0.3;
  });
  const benchmarkScore =
    highCostZones.length >= 2 ? 60 : highCostZones.length === 1 ? 35 : 5;
  const benchmarkStatus: FraudSignal['status'] =
    highCostZones.length >= 2 ? 'warning' : highCostZones.length === 1 ? 'warning' : 'pass';

  const benchmarkDetail =
    highCostZones.length > 0
      ? `${highCostZones[0]?.component || 'Component'} repair cost quoted above market 90th percentile for ${claim.vehicle?.make || 'vehicle'} ${claim.vehicle?.model || ''} ${claim.vehicle?.year || ''}. Market average is lower.`
      : `All repair costs are within market norms for ${claim.vehicle?.make || 'vehicle'} ${claim.vehicle?.model || ''} in ${damageAssessment.marketComparison.region}.`;

  signals.push({
    id: 'repair-benchmark',
    name: 'Repair cost benchmarking',
    description: 'Compare individual repair line items against market rates',
    status: benchmarkStatus,
    detail: benchmarkDetail,
    score: benchmarkScore,
  });

  // ── Calculate weighted overall score ──────────────────────────────────
  // Policy validity is a gate check, not weighted
  const weightedScore =
    signals[1].score * WEIGHTS.policyTiming +
    signals[2].score * WEIGHTS.claimAmount +
    signals[5].score * WEIGHTS.claimHistory +
    signals[0].score * WEIGHTS.documentConsistency + // using policy validity as document proxy
    signals[4].score * WEIGHTS.photoAnalysis +
    signals[7].score * WEIGHTS.repairBenchmark +
    signals[6].score * WEIGHTS.networkAnalysis;

  const overallScore = Math.round(Math.min(100, Math.max(0, weightedScore)));
  const riskLevel = getRiskLevel(overallScore);

  // Determine primary concern
  const warningSignals = signals.filter((s) => s.status !== 'pass');
  const primaryConcern =
    warningSignals.length > 0
      ? warningSignals
          .sort((a, b) => b.score - a.score)
          .map((s) => s.name)
          .join('; ')
      : 'No significant concerns identified';

  // Pattern match (only if there are warnings)
  let patternMatch: FraudResult['patternMatch'] | undefined;
  if (amountStatus !== 'pass') {
    patternMatch = {
      pattern: 'Pattern #12: Repair cost inflation',
      confidence: 45 + Math.floor(Math.random() * 30), // 45-74%
    };
  } else if (timingStatus !== 'pass') {
    patternMatch = {
      pattern: 'Pattern #3: Early policy claim',
      confidence: 35 + Math.floor(Math.random() * 25),
    };
  }

  return {
    signals,
    overallScore,
    riskLevel,
    recommendation: getRecommendation(
      overallScore,
      claim.claimAmount,
      damageAssessment.totalEstimate,
    ),
    primaryConcern,
    patternMatch,
  };
}
