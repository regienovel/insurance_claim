// Decision engine — produces the final claim decision based on fraud analysis and damage assessment

import { type Claim } from './claimGenerator';
import { type FraudResult } from './fraudScorer';
import { type DamageAssessment } from './damageAssessor';

// ── Interfaces ──────────────────────────────────────────────────────────────

export type DecisionType =
  | 'auto-approved'
  | 'approved'
  | 'approved-adjusted'
  | 'review'
  | 'declined';

export interface NextStep {
  icon: string;
  action: string;
}

export interface ClaimDecision {
  decision: DecisionType;
  originalAmount: number;
  approvedAmount: number;
  adjustmentReason?: string;
  fraudRisk: string;
  processingTime: string;
  manualEquivalent: string;
  timeSaved: string;
  confidence: number;
  nextSteps: NextStep[];
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function formatProcessingTime(): string {
  const minutes = 1 + Math.floor(Math.random() * 3); // 1-3 min
  const seconds = Math.floor(Math.random() * 60);
  return `${minutes} min ${seconds} sec`;
}

function calculateTimeSaved(processingTimeStr: string): string {
  // Manual equivalent is 8.3 business days
  // Parse our processing time to subtract from that
  const match = processingTimeStr.match(/(\d+)\s*min\s*(\d+)\s*sec/);
  if (!match) return '8 days, 22 hours';

  const totalMinutes = parseInt(match[1]) + parseInt(match[2]) / 60;
  // 8.3 business days = ~8 days, 2.4 hours = ~11,928 minutes (with 24h days)
  // Using business hours: 8.3 * 8h = 66.4 hours = 3,984 minutes
  const manualMinutes = 8.3 * 24 * 60; // ~11,952 minutes in calendar time
  const savedMinutes = Math.round(manualMinutes - totalMinutes);

  const days = Math.floor(savedMinutes / (24 * 60));
  const hours = Math.floor((savedMinutes % (24 * 60)) / 60);
  const mins = savedMinutes % 60;

  return `${days} days, ${hours} hours, ${mins} minutes`;
}

function generateNextSteps(
  decision: DecisionType,
  approvedAmount: number,
  hasAdjustment: boolean,
): NextStep[] {
  const steps: NextStep[] = [];

  if (decision === 'auto-approved' || decision === 'approved' || decision === 'approved-adjusted') {
    steps.push({
      icon: '📱',
      action: 'SMS notification sent to policyholder',
    });
    steps.push({
      icon: '🏦',
      action: `Payment of GH₵ ${approvedAmount.toLocaleString()} initiated to bank account`,
    });
    steps.push({
      icon: '📋',
      action: 'Case file auto-generated and archived',
    });
    if (hasAdjustment) {
      steps.push({
        icon: '🔔',
        action: 'Adjuster notified of amount adjustment for review',
      });
    }
  } else if (decision === 'review') {
    steps.push({
      icon: '🔔',
      action: 'Claim routed to senior adjuster for manual review',
    });
    steps.push({
      icon: '📋',
      action: 'AI analysis report attached to case file',
    });
    steps.push({
      icon: '📱',
      action: 'Policyholder notified of review — estimated 24-48 hours',
    });
    steps.push({
      icon: '🔍',
      action: 'Fraud investigation team flagged for monitoring',
    });
  } else {
    // declined
    steps.push({
      icon: '🚨',
      action: 'Fraud alert filed with National Insurance Commission (NIC)',
    });
    steps.push({
      icon: '📋',
      action: 'Case file generated with AI evidence summary',
    });
    steps.push({
      icon: '📱',
      action: 'Policyholder notified of claim denial with appeal process',
    });
    steps.push({
      icon: '🔒',
      action: 'Policy flagged for underwriting review',
    });
  }

  return steps;
}

// ── Main decision engine ────────────────────────────────────────────────────

/**
 * Makes the final claim decision based on fraud score thresholds:
 * - 0-20:  AUTO-APPROVE (full amount)
 * - 21-40: APPROVE (full amount)
 * - 41-60: APPROVE with ADJUSTMENT (AI estimate + 5% margin)
 * - 61-80: REVIEW (route to human)
 * - 81-100: DECLINE (fraud alert)
 */
export function makeDecision(
  claim: Claim,
  fraudResult: FraudResult,
  damageAssessment: DamageAssessment,
): ClaimDecision {
  const score = fraudResult.overallScore;
  const processingTime = formatProcessingTime();

  let decision: DecisionType;
  let approvedAmount: number;
  let adjustmentReason: string | undefined;

  if (score <= 20) {
    decision = 'auto-approved';
    approvedAmount = claim.claimAmount;
  } else if (score <= 40) {
    decision = 'approved';
    approvedAmount = claim.claimAmount;
  } else if (score <= 60) {
    decision = 'approved-adjusted';
    approvedAmount = Math.round(damageAssessment.totalEstimate * 1.05);
    adjustmentReason = `Repair cost estimate adjusted to market rate based on ${damageAssessment.marketComparison.quotes} comparable quotes in ${damageAssessment.marketComparison.region} region`;
  } else if (score <= 80) {
    decision = 'review';
    approvedAmount = 0; // pending human review
    adjustmentReason = `Claim requires manual review due to ${fraudResult.primaryConcern}`;
  } else {
    decision = 'declined';
    approvedAmount = 0;
    adjustmentReason = `Claim declined — high fraud risk indicators: ${fraudResult.primaryConcern}`;
  }

  const hasAdjustment = decision === 'approved-adjusted';
  const confidence = parseFloat(
    (decision === 'declined'
      ? 88 + Math.random() * 8  // 88-96
      : 93 + Math.random() * 6  // 93-99
    ).toFixed(1),
  );

  return {
    decision,
    originalAmount: claim.claimAmount,
    approvedAmount,
    adjustmentReason,
    fraudRisk: `${fraudResult.riskLevel.charAt(0).toUpperCase() + fraudResult.riskLevel.slice(1)} (${score}/100)`,
    processingTime,
    manualEquivalent: '8.3 business days',
    timeSaved: calculateTimeSaved(processingTime),
    confidence,
    nextSteps: generateNextSteps(decision, approvedAmount, hasAdjustment),
  };
}
