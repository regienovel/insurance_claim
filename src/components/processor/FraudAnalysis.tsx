'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Loader2,
  Fingerprint,
  Search,
} from 'lucide-react';
import { type Claim } from '@/lib/engine/claimGenerator';
import { type DamageAssessment } from '@/lib/engine/damageAssessor';
import { scoreFraud, type FraudSignal, type FraudResult } from '@/lib/engine/fraudScorer';
import ConfidenceGauge from '@/components/shared/ConfidenceGauge';

interface FraudAnalysisProps {
  claim: Claim;
  damageAssessment: DamageAssessment;
  onComplete: (result: FraudResult) => void;
}

const riskLevelColors: Record<string, { bg: string; text: string; border: string }> = {
  low: { bg: 'bg-emerald-accent/15', text: 'text-emerald-accent', border: 'border-emerald-accent/30' },
  'low-medium': { bg: 'bg-emerald-accent/10', text: 'text-emerald-accent', border: 'border-emerald-accent/20' },
  medium: { bg: 'bg-amber-accent/15', text: 'text-amber-accent', border: 'border-amber-accent/30' },
  high: { bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/30' },
  critical: { bg: 'bg-rose-accent/15', text: 'text-rose-accent', border: 'border-rose-accent/30' },
};

function SignalCard({
  signal,
  isRevealed,
  index,
}: {
  signal: FraudSignal;
  isRevealed: boolean;
  index: number;
}) {
  const statusConfig = {
    pass: {
      icon: CheckCircle,
      iconColor: 'text-emerald-accent',
      bg: 'bg-emerald-accent/5',
      border: 'border-emerald-accent/20',
      label: 'PASS',
      labelBg: 'bg-emerald-accent/15 text-emerald-accent',
    },
    warning: {
      icon: AlertTriangle,
      iconColor: 'text-amber-accent',
      bg: 'bg-amber-accent/5',
      border: 'border-amber-accent/20',
      label: 'WARNING',
      labelBg: 'bg-amber-accent/15 text-amber-accent',
    },
    critical: {
      icon: XCircle,
      iconColor: 'text-rose-accent',
      bg: 'bg-rose-accent/5',
      border: 'border-rose-accent/20',
      label: 'CRITICAL',
      labelBg: 'bg-rose-accent/15 text-rose-accent',
    },
  };

  if (!isRevealed) {
    // Checking state
    return (
      <motion.div
        className="flex items-center gap-3 p-3 bg-sky-accent/5 border border-sky-accent/20 rounded-lg"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.1 }}
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <Loader2 className="w-5 h-5 text-sky-accent" />
        </motion.div>
        <div className="flex-1">
          <p className="text-sm font-medium text-text-primary">{signal.name}</p>
          <p className="text-xs text-text-tertiary">{signal.description}</p>
        </div>
        <motion.div
          className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-accent/15 text-sky-accent"
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          CHECKING...
        </motion.div>
      </motion.div>
    );
  }

  // Resolved state
  const config = statusConfig[signal.status];
  const Icon = config.icon;

  return (
    <motion.div
      className={`flex items-start gap-3 p-3 ${config.bg} border ${config.border} rounded-lg`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, type: 'spring', stiffness: 200 }}
    >
      <div className="mt-0.5">
        <Icon className={`w-5 h-5 ${config.iconColor}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-sm font-medium text-text-primary">{signal.name}</p>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${config.labelBg}`}>
            {config.label}
          </span>
        </div>
        <p className="text-xs text-text-secondary leading-relaxed">{signal.detail}</p>
      </div>
    </motion.div>
  );
}

export default function FraudAnalysis({
  claim,
  damageAssessment,
  onComplete,
}: FraudAnalysisProps) {
  const [revealedCount, setRevealedCount] = useState(0);
  const [showOverallScore, setShowOverallScore] = useState(false);

  const fraudResult = useMemo(
    () => scoreFraud(claim, damageAssessment),
    [claim, damageAssessment]
  );

  // Reveal signals one by one with suspenseful timing
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    fraudResult.signals.forEach((_, index) => {
      // Variable delays: 800-1500ms per signal for suspense
      const delay = 600 + index * (800 + Math.random() * 700);
      const timer = setTimeout(() => {
        setRevealedCount(index + 1);
      }, delay);
      timers.push(timer);
    });

    // Show overall score after all signals
    const totalDelay = 600 + fraudResult.signals.length * 1200 + 800;
    const scoreTimer = setTimeout(() => {
      setShowOverallScore(true);
    }, totalDelay);
    timers.push(scoreTimer);

    return () => timers.forEach(clearTimeout);
  }, [fraudResult.signals]);

  // Auto-advance after score reveal
  const handleComplete = useCallback(() => {
    onComplete(fraudResult);
  }, [onComplete, fraudResult]);

  useEffect(() => {
    if (showOverallScore) {
      const timeout = setTimeout(handleComplete, 3000);
      return () => clearTimeout(timeout);
    }
  }, [showOverallScore, handleComplete]);

  const riskColors = riskLevelColors[fraudResult.riskLevel] || riskLevelColors['medium'];
  const riskLabel = fraudResult.riskLevel.toUpperCase().replace('-', ' ');

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Header */}
      <motion.div
        className="flex items-center gap-3 mb-6"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="w-10 h-10 rounded-lg bg-amber-accent/15 flex items-center justify-center">
          <Shield className="w-5 h-5 text-amber-accent" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-text-primary">Fraud Analysis</h2>
          <p className="text-xs text-text-secondary">
            Running {fraudResult.signals.length} fraud signal checks...
          </p>
        </div>
        <div className="ml-auto text-sm text-text-tertiary">
          {revealedCount}/{fraudResult.signals.length} complete
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT / MAIN - Signal checks (spans 2 columns) */}
        <div className="lg:col-span-2 space-y-3">
          {fraudResult.signals.map((signal, index) => (
            <SignalCard
              key={signal.id}
              signal={signal}
              isRevealed={index < revealedCount}
              index={index}
            />
          ))}
        </div>

        {/* RIGHT - Overall score panel */}
        <div className="space-y-4">
          {/* Score gauge */}
          <motion.div
            className="bg-bg-card border border-border-card rounded-xl p-5"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary mb-4 text-center">
              Overall Fraud Risk Score
            </h3>

            <AnimatePresence>
              {showOverallScore ? (
                <motion.div
                  className="flex flex-col items-center"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <ConfidenceGauge score={fraudResult.overallScore} size="lg" />
                  <motion.div
                    className={`mt-3 px-4 py-1.5 rounded-full text-sm font-bold ${riskColors.bg} ${riskColors.text} border ${riskColors.border}`}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    {riskLabel}
                  </motion.div>
                  <p className="text-lg font-bold text-text-primary mt-2">
                    {fraudResult.overallScore}/100
                  </p>
                </motion.div>
              ) : (
                <div className="flex flex-col items-center py-6">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  >
                    <Search className="w-10 h-10 text-sky-accent/40" />
                  </motion.div>
                  <p className="text-xs text-text-tertiary mt-3">Analyzing signals...</p>
                </div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Primary concern */}
          <AnimatePresence>
            {showOverallScore && (
              <motion.div
                className="bg-bg-card border border-border-card rounded-xl p-4 space-y-4"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                {/* Concern */}
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">
                    Primary Concern
                  </span>
                  <p className="text-sm text-text-secondary mt-1 leading-relaxed">
                    {fraudResult.primaryConcern}
                  </p>
                </div>

                {/* Recommendation */}
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">
                    AI Recommendation
                  </span>
                  <p className="text-sm text-text-primary mt-1 font-medium leading-relaxed">
                    {fraudResult.recommendation}
                  </p>
                </div>

                {/* Pattern match */}
                {fraudResult.patternMatch && (
                  <div className="bg-bg-secondary/50 rounded-lg p-3 border border-border-card/50">
                    <div className="flex items-center gap-2 mb-1">
                      <Fingerprint className="w-3.5 h-3.5 text-amber-accent" />
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">
                        Pattern Library Match
                      </span>
                    </div>
                    <p className="text-xs text-amber-accent font-medium">
                      Partial match to {fraudResult.patternMatch.pattern}
                    </p>
                    <p className="text-xs text-text-tertiary mt-0.5">
                      {fraudResult.patternMatch.confidence}% match confidence
                    </p>
                    <p className="text-xs text-text-tertiary mt-1">
                      No match to organised fraud patterns
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
