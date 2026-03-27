'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, RotateCcw, Gauge } from 'lucide-react';
import { useDemoStore } from '@/lib/store/demoStore';
import { generateClaim } from '@/lib/engine/claimGenerator';
import { assessDamage, type DamageAssessment } from '@/lib/engine/damageAssessor';
import { scoreFraud, type FraudResult } from '@/lib/engine/fraudScorer';
import { makeDecision, type ClaimDecision as ClaimDecisionType } from '@/lib/engine/decisionEngine';
import ProcessStepper from '@/components/processor/ProcessStepper';
import DocumentReceived from '@/components/processor/DocumentReceived';
import DocumentScan from '@/components/processor/DocumentScan';
import DamageAssessmentComponent from '@/components/processor/DamageAssessment';
import FraudAnalysis from '@/components/processor/FraudAnalysis';
import ClaimDecision from '@/components/processor/ClaimDecision';

const stageLabels: Record<number, string> = {
  1: 'Document Received',
  2: 'AI Document Scan',
  3: 'Damage Assessment',
  4: 'Fraud Analysis',
  5: 'Decision',
};

const stageTransition = {
  initial: { opacity: 0, y: 20, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -20, scale: 0.98 },
  transition: { duration: 0.4, ease: 'easeInOut' as const },
};

export default function ProcessorPage() {
  const {
    currentClaim,
    currentStage,
    processingSpeed,
    setCurrentClaim,
    nextStage,
    resetProcessor,
    setProcessingSpeed,
  } = useDemoStore();

  const [damageAssessment, setDamageAssessment] = useState<DamageAssessment | null>(null);
  const [fraudResult, setFraudResult] = useState<FraudResult | null>(null);
  const [decision, setDecision] = useState<ClaimDecisionType | null>(null);

  // Generate a claim on mount if none exists
  useEffect(() => {
    if (!currentClaim) {
      const claim = generateClaim();
      setCurrentClaim(claim);
    }
  }, [currentClaim, setCurrentClaim]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case 'n':
        case ' ':
          e.preventDefault();
          handleNextStage();
          break;
        case 'r':
          e.preventDefault();
          handleReset();
          break;
        case 's':
          e.preventDefault();
          cycleSpeed();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStage, currentClaim]);

  const cycleSpeed = useCallback(() => {
    const speeds: Array<'slow' | 'normal' | 'fast'> = ['slow', 'normal', 'fast'];
    const currentIndex = speeds.indexOf(processingSpeed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    setProcessingSpeed(speeds[nextIndex]);
  }, [processingSpeed, setProcessingSpeed]);

  const handleNextStage = useCallback(() => {
    if (!currentClaim) return;
    if (currentStage >= 5) return;

    // When advancing from stage 3 without having a damage assessment, generate one
    if (currentStage === 2) {
      // Moving to stage 3 is fine, assessment runs inside the component
      nextStage();
    } else if (currentStage === 3 && !damageAssessment) {
      // Force generate a damage assessment if skipping forward
      const assessment = assessDamage(currentClaim);
      setDamageAssessment(assessment);
      nextStage();
    } else if (currentStage === 4 && !fraudResult && damageAssessment) {
      // Force generate fraud result if skipping forward
      const result = scoreFraud(currentClaim, damageAssessment);
      setFraudResult(result);
      const dec = makeDecision(currentClaim, result, damageAssessment);
      setDecision(dec);
      nextStage();
    } else {
      nextStage();
    }
  }, [currentClaim, currentStage, damageAssessment, fraudResult, nextStage]);

  const handleReset = useCallback(() => {
    const newClaim = generateClaim();
    setCurrentClaim(newClaim);
    setDamageAssessment(null);
    setFraudResult(null);
    setDecision(null);
    resetProcessor();
  }, [setCurrentClaim, resetProcessor]);

  // Stage 1: Process button clicked
  const handleProcessClaim = useCallback(() => {
    nextStage();
  }, [nextStage]);

  // Stage 2: Document scan complete
  const handleScanComplete = useCallback(() => {
    nextStage();
  }, [nextStage]);

  // Stage 3: Damage assessment complete
  const handleDamageComplete = useCallback(
    (assessment: DamageAssessment) => {
      setDamageAssessment(assessment);
      nextStage();
    },
    [nextStage]
  );

  // Stage 4: Fraud analysis complete
  const handleFraudComplete = useCallback(
    (result: FraudResult) => {
      setFraudResult(result);
      if (currentClaim && damageAssessment) {
        const dec = makeDecision(currentClaim, result, damageAssessment);
        setDecision(dec);
      }
      nextStage();
    },
    [nextStage, currentClaim, damageAssessment]
  );

  if (!currentClaim) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          className="text-text-tertiary text-sm"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          Generating claim...
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)]">
      {/* Top: Process Stepper */}
      <div className="border-b border-border-card bg-bg-secondary/30">
        <div className="max-w-7xl mx-auto">
          <ProcessStepper currentStage={currentStage} />
        </div>
      </div>

      {/* Main: Stage Content */}
      <div className="flex-1 overflow-y-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {currentStage === 1 && (
            <motion.div
              key="stage-1"
              {...stageTransition}
            >
              <DocumentReceived
                claim={currentClaim}
                onProcess={handleProcessClaim}
              />
            </motion.div>
          )}

          {currentStage === 2 && (
            <motion.div
              key="stage-2"
              {...stageTransition}
            >
              <DocumentScan
                claim={currentClaim}
                onComplete={handleScanComplete}
              />
            </motion.div>
          )}

          {currentStage === 3 && (
            <motion.div
              key="stage-3"
              {...stageTransition}
            >
              <DamageAssessmentComponent
                claim={currentClaim}
                onComplete={handleDamageComplete}
              />
            </motion.div>
          )}

          {currentStage === 4 && damageAssessment && (
            <motion.div
              key="stage-4"
              {...stageTransition}
            >
              <FraudAnalysis
                claim={currentClaim}
                damageAssessment={damageAssessment}
                onComplete={handleFraudComplete}
              />
            </motion.div>
          )}

          {currentStage === 5 && decision && (
            <motion.div
              key="stage-5"
              {...stageTransition}
            >
              <ClaimDecision
                claim={currentClaim}
                decision={decision}
              />
            </motion.div>
          )}

          {/* Fallback for stage 4 without damage assessment */}
          {currentStage === 4 && !damageAssessment && (
            <motion.div
              key="stage-4-fallback"
              className="flex flex-col items-center justify-center py-20"
              {...stageTransition}
            >
              <p className="text-text-secondary text-sm mb-4">
                Damage assessment data required. Generating...
              </p>
              <FallbackLoader
                onReady={() => {
                  const assessment = assessDamage(currentClaim);
                  setDamageAssessment(assessment);
                }}
              />
            </motion.div>
          )}

          {/* Fallback for stage 5 without decision */}
          {currentStage === 5 && !decision && damageAssessment && (
            <motion.div
              key="stage-5-fallback"
              className="flex flex-col items-center justify-center py-20"
              {...stageTransition}
            >
              <p className="text-text-secondary text-sm mb-4">
                Generating decision...
              </p>
              <FallbackLoader
                onReady={() => {
                  const result = scoreFraud(currentClaim, damageAssessment);
                  setFraudResult(result);
                  const dec = makeDecision(currentClaim, result, damageAssessment);
                  setDecision(dec);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom: Controls Bar */}
      <div className="border-t border-border-card bg-bg-secondary/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Left: Stage indicator */}
          <div className="flex items-center gap-3">
            <span className="text-sm text-text-secondary">
              Stage{' '}
              <span className="font-bold text-text-primary">{currentStage}</span>{' '}
              of{' '}
              <span className="font-bold text-text-primary">5</span>
              <span className="text-text-tertiary mx-2">&mdash;</span>
              <span className="text-sky-accent font-medium">
                {stageLabels[currentStage]}
              </span>
            </span>
          </div>

          {/* Right: Control buttons */}
          <div className="flex items-center gap-3">
            {/* Speed indicator */}
            <button
              onClick={cycleSpeed}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-text-tertiary hover:text-text-secondary bg-bg-card border border-border-card hover:border-border-card/80 transition-colors"
              title="Cycle speed (S)"
            >
              <Gauge className="w-3.5 h-3.5" />
              <span className="uppercase tracking-wider">
                {processingSpeed}
              </span>
            </button>

            {/* Reset button */}
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary bg-bg-card border border-border-card hover:border-rose-accent/30 transition-colors"
              title="Reset (R)"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>

            {/* Next stage button */}
            {currentStage < 5 && (
              <motion.button
                onClick={handleNextStage}
                className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-semibold text-white bg-sky-accent hover:bg-sky-accent/90 transition-colors"
                title="Next Stage (N / Space)"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <span>Next Stage</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            )}

            {currentStage === 5 && (
              <motion.button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-semibold text-white bg-emerald-accent hover:bg-emerald-accent/90 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <RotateCcw className="w-4 h-4" />
                <span>New Claim</span>
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Small helper component that fires onReady after a brief delay,
 * used for fallback scenarios when stages are skipped.
 */
function FallbackLoader({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onReady, 500);
    return () => clearTimeout(timer);
  }, [onReady]);

  return (
    <motion.div
      className="w-8 h-8 border-2 border-sky-accent/30 border-t-sky-accent rounded-full"
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
    />
  );
}
