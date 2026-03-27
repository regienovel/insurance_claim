'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Eye,
  Zap,
  Clock,
  Award,
  Smartphone,
  Landmark,
  FileText,
  Bell,
  ShieldAlert,
  Lock,
  Search,
} from 'lucide-react';
import { type Claim } from '@/lib/engine/claimGenerator';
import {
  type ClaimDecision as ClaimDecisionType,
  type DecisionType,
} from '@/lib/engine/decisionEngine';
import { formatCurrency } from '@/lib/utils/formatters';
import { stampAnimation } from '@/lib/utils/animations';

interface ClaimDecisionProps {
  claim: Claim;
  decision: ClaimDecisionType;
}

const decisionConfig: Record<
  DecisionType,
  {
    icon: React.ElementType;
    label: string;
    sublabel: string;
    colorClass: string;
    bgClass: string;
    borderClass: string;
    glowColor: string;
    flashColor: string;
  }
> = {
  'auto-approved': {
    icon: CheckCircle,
    label: 'AUTO-APPROVED',
    sublabel: 'Instant Payment',
    colorClass: 'text-emerald-accent',
    bgClass: 'bg-emerald-accent/15',
    borderClass: 'border-emerald-accent/40',
    glowColor: 'rgba(5, 150, 105, 0.4)',
    flashColor: 'rgba(5, 150, 105, 0.25)',
  },
  approved: {
    icon: CheckCircle,
    label: 'APPROVED',
    sublabel: 'Full Amount',
    colorClass: 'text-emerald-accent',
    bgClass: 'bg-emerald-accent/15',
    borderClass: 'border-emerald-accent/40',
    glowColor: 'rgba(5, 150, 105, 0.4)',
    flashColor: 'rgba(5, 150, 105, 0.25)',
  },
  'approved-adjusted': {
    icon: CheckCircle,
    label: 'APPROVED — ADJUSTED',
    sublabel: 'Amount Adjusted to Market Rate',
    colorClass: 'text-emerald-accent',
    bgClass: 'bg-emerald-accent/15',
    borderClass: 'border-emerald-accent/40',
    glowColor: 'rgba(5, 150, 105, 0.4)',
    flashColor: 'rgba(5, 150, 105, 0.2)',
  },
  review: {
    icon: Eye,
    label: 'UNDER REVIEW',
    sublabel: 'Routed to Adjuster',
    colorClass: 'text-amber-accent',
    bgClass: 'bg-amber-accent/15',
    borderClass: 'border-amber-accent/40',
    glowColor: 'rgba(245, 158, 11, 0.4)',
    flashColor: 'rgba(245, 158, 11, 0.2)',
  },
  declined: {
    icon: XCircle,
    label: 'DECLINED',
    sublabel: 'Fraud Alert Filed',
    colorClass: 'text-rose-accent',
    bgClass: 'bg-rose-accent/15',
    borderClass: 'border-rose-accent/40',
    glowColor: 'rgba(225, 29, 72, 0.4)',
    flashColor: 'rgba(225, 29, 72, 0.25)',
  },
};

// Map emoji strings from decisionEngine to lucide icons
function getStepIcon(emoji: string) {
  const map: Record<string, React.ElementType> = {
    '\uD83D\uDCF1': Smartphone,
    '\uD83C\uDFE6': Landmark,
    '\uD83D\uDCCB': FileText,
    '\uD83D\uDD14': Bell,
    '\uD83D\uDEA8': ShieldAlert,
    '\uD83D\uDD0D': Search,
    '\uD83D\uDD12': Lock,
  };
  return map[emoji] || Bell;
}

// ── Processing ring ─────────────────────────────────────────────────────
function ProcessingRing() {
  return (
    <div className="relative w-24 h-24">
      {/* Outer spinning ring */}
      <motion.svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 100 100"
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="50" cy="50" r="44" fill="none" stroke="#1F2937" strokeWidth="3" />
        <motion.circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke="#0EA5E9"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="70 210"
          style={{ filter: 'drop-shadow(0 0 6px rgba(14,165,233,0.5))' }}
        />
      </motion.svg>
      {/* Inner counter-spinning ring */}
      <motion.svg
        className="absolute inset-3 w-[calc(100%-24px)] h-[calc(100%-24px)]"
        viewBox="0 0 100 100"
        animate={{ rotate: -360 }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
      >
        <motion.circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke="#0EA5E9"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="30 95"
          opacity="0.4"
        />
      </motion.svg>
      {/* Center pulsing dot */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div
          className="w-3 h-3 rounded-full bg-sky-accent"
          style={{ boxShadow: '0 0 12px rgba(14,165,233,0.6)' }}
        />
      </motion.div>
    </div>
  );
}

// ── Time saved counter — counts up days, hours, minutes ─────────────────
function TimeSavedCounter({ timeSaved }: { timeSaved: string }) {
  // Parse "X days, Y hours, Z minutes"
  const match = timeSaved.match(/(\d+)\s*days?,\s*(\d+)\s*hours?,\s*(\d+)\s*minutes?/);
  const targetDays = match ? parseInt(match[1]) : 8;
  const targetHours = match ? parseInt(match[2]) : 22;
  const targetMinutes = match ? parseInt(match[3]) : 13;

  const totalTargetMinutes = targetDays * 24 * 60 + targetHours * 60 + targetMinutes;

  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 40, damping: 18 });
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Small delay so user sees it start from 0
    const t = setTimeout(() => mv.set(totalTargetMinutes), 200);
    return () => clearTimeout(t);
  }, [mv, totalTargetMinutes]);

  useEffect(() => {
    const unsubscribe = spring.on('change', (val) => {
      if (!ref.current) return;
      const v = Math.round(val);
      const d = Math.floor(v / (24 * 60));
      const h = Math.floor((v % (24 * 60)) / 60);
      const m = v % 60;
      ref.current.textContent = `${d} days, ${h} hours, ${m} min`;
    });
    return unsubscribe;
  }, [spring]);

  return <span ref={ref}>0 days, 0 hours, 0 min</span>;
}

// ── Stamp impact lines — radial lines that burst out on stamp ───────────
function StampImpactLines({ color }: { color: string }) {
  const lines = Array.from({ length: 12 }, (_, i) => {
    const angle = (i * 30 * Math.PI) / 180;
    return { angle, length: 20 + Math.random() * 25 };
  });

  return (
    <div className="absolute inset-0 pointer-events-none">
      {lines.map((line, i) => {
        const startR = 110; // radius from center where lines start
        const endR = startR + line.length;
        const sx = 50 + (startR * Math.cos(line.angle)) / 2.5;
        const sy = 50 + (startR * Math.sin(line.angle)) / 2.5;
        const ex = 50 + (endR * Math.cos(line.angle)) / 2.5;
        const ey = 50 + (endR * Math.sin(line.angle)) / 2.5;

        return (
          <motion.svg
            key={i}
            className="absolute inset-0 w-full h-full overflow-visible"
            viewBox="0 0 100 100"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.7, 0] }}
            transition={{ duration: 0.5, delay: 0.05 + i * 0.02 }}
          >
            <line
              x1={sx}
              y1={sy}
              x2={ex}
              y2={ey}
              stroke={color}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </motion.svg>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
export default function ClaimDecision({ claim, decision }: ClaimDecisionProps) {
  const [phase, setPhase] = useState<'calculating' | 'flash' | 'stamp' | 'details' | 'nextsteps'>(
    'calculating',
  );
  const [revealedDetails, setRevealedDetails] = useState(0);
  const [revealedSteps, setRevealedSteps] = useState(0);

  const config = decisionConfig[decision.decision];
  const Icon = config.icon;

  // Detail items to cascade in
  const detailItems = [
    {
      label: 'Original Claim',
      value: formatCurrency(decision.originalAmount),
      valueClass: 'text-text-primary',
      icon: FileText,
    },
    ...(decision.approvedAmount > 0
      ? [
          {
            label: 'AI-Approved Amount',
            value: formatCurrency(decision.approvedAmount),
            valueClass: 'text-emerald-accent',
            icon: CheckCircle,
          },
        ]
      : []),
    {
      label: 'Fraud Risk',
      value: decision.fraudRisk,
      valueClass: config.colorClass,
      icon: ShieldAlert,
    },
    {
      label: 'Processing Time',
      value: decision.processingTime,
      valueClass: 'text-sky-accent',
      icon: Clock,
      sub: `Manual equivalent: ${decision.manualEquivalent}`,
    },
    {
      label: 'Time Saved',
      value: '__COUNTER__', // sentinel — rendered as animated counter
      valueClass: 'text-gold-accent',
      icon: Zap,
    },
    {
      label: 'Confidence',
      value: `${decision.confidence}%`,
      valueClass: 'text-text-primary',
      icon: Award,
    },
  ];

  // ── Phase timeline ──────────────────────────────────────────────────
  useEffect(() => {
    const t: ReturnType<typeof setTimeout>[] = [];

    // Phase 1 → flash  (1.5s calculating)
    t.push(setTimeout(() => setPhase('flash'), 1500));

    // Phase 2 → stamp  (flash lasts 0.05s, stamp starts right after)
    t.push(setTimeout(() => setPhase('stamp'), 1550));

    // Phase 3 → details  (stamp bounce ~1s)
    t.push(setTimeout(() => setPhase('details'), 2800));

    // Phase 4 → nextsteps  (after all details cascade)
    const detailsDuration = detailItems.length * 100 + 600;
    t.push(setTimeout(() => setPhase('nextsteps'), 2800 + detailsDuration + 400));

    return () => t.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Cascade detail items ────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'details' && phase !== 'nextsteps') return;
    const t: ReturnType<typeof setTimeout>[] = [];
    detailItems.forEach((_, i) => {
      t.push(setTimeout(() => setRevealedDetails(i + 1), i * 100));
    });
    return () => t.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // ── Cascade next-steps ──────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'nextsteps') return;
    const t: ReturnType<typeof setTimeout>[] = [];
    decision.nextSteps.forEach((_, i) => {
      t.push(setTimeout(() => setRevealedSteps(i + 1), i * 300));
    });
    return () => t.forEach(clearTimeout);
  }, [phase, decision.nextSteps]);

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center relative">
      {/* ── SCREEN FLASH — full-viewport colour burst ── */}
      <AnimatePresence>
        {phase === 'flash' && (
          <motion.div
            key="flash"
            className="fixed inset-0 z-50 pointer-events-none"
            style={{ backgroundColor: config.flashColor }}
            initial={{ opacity: 0.9 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>

      {/* ── PHASE 1: Calculating... ── */}
      <AnimatePresence mode="wait">
        {phase === 'calculating' && (
          <motion.div
            key="calc"
            className="flex flex-col items-center justify-center py-24"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.25 }}
          >
            <ProcessingRing />
            <motion.p
              className="text-text-secondary mt-6 text-sm font-medium tracking-wide"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              Calculating final decision...
            </motion.p>
            {/* Scanning signal labels */}
            <div className="mt-4 flex flex-col items-center gap-1.5">
              {['Aggregating damage assessment', 'Cross-referencing fraud signals', 'Evaluating claim validity'].map(
                (text, i) => (
                  <motion.span
                    key={text}
                    className="text-[11px] text-text-tertiary"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 0.7, x: 0 }}
                    transition={{ delay: i * 0.3 + 0.2 }}
                  >
                    {text}...
                  </motion.span>
                ),
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── PHASES 2-5: Stamp + details + nextsteps ── */}
      {phase !== 'calculating' && (
        <motion.div
          className="w-full flex flex-col items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15 }}
        >
          {/* ── THE STAMP ── */}
          <div className="relative">
            {/* Impact lines burst — radial lines on stamp landing */}
            {phase !== 'flash' && <StampImpactLines color={config.glowColor} />}

            <motion.div
              className={`relative flex flex-col items-center justify-center px-14 py-10 rounded-2xl border-4 ${config.borderClass} ${config.bgClass}`}
              variants={stampAnimation}
              initial="hidden"
              animate="visible"
              style={{
                boxShadow: `0 0 50px ${config.glowColor}, 0 0 100px ${config.glowColor}`,
              }}
            >
              {/* Thud effect — concentric rings that expand out on impact */}
              <motion.div
                className="absolute inset-0 rounded-2xl pointer-events-none"
                initial={{ boxShadow: `0 0 0 0px ${config.glowColor}` }}
                animate={{ boxShadow: `0 0 0 20px transparent` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
              <motion.div
                className="absolute inset-0 rounded-2xl pointer-events-none"
                initial={{ boxShadow: `0 0 0 0px ${config.glowColor}` }}
                animate={{ boxShadow: `0 0 0 40px transparent` }}
                transition={{ duration: 0.8, ease: 'easeOut', delay: 0.05 }}
              />

              <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 12, delay: 0.1 }}
              >
                <Icon className={`w-16 h-16 ${config.colorClass} mb-3`} />
              </motion.div>
              <h1
                className={`text-3xl md:text-5xl font-bold ${config.colorClass} tracking-wider text-center`}
              >
                {config.label}
              </h1>
              <motion.p
                className={`text-sm md:text-base font-semibold ${config.colorClass} mt-2 opacity-80`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 0.8, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                — {config.sublabel} —
              </motion.p>
            </motion.div>
          </div>

          {/* ── DECISION DETAILS — cascading cards ── */}
          <AnimatePresence>
            {(phase === 'details' || phase === 'nextsteps') && (
              <motion.div
                className="mt-8 w-full bg-bg-card border border-border-card rounded-xl overflow-hidden"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 22 }}
              >
                <div className="px-6 py-4 border-b border-border-card flex items-center gap-2">
                  <Award className="w-4 h-4 text-gold-accent" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    Decision Summary
                  </span>
                </div>

                <div className="p-6 grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-5">
                  {detailItems.map((item, i) => (
                    <AnimatePresence key={item.label}>
                      {i < revealedDetails && (
                        <motion.div
                          initial={{ opacity: 0, y: 12, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{
                            type: 'spring',
                            stiffness: 350,
                            damping: 25,
                          }}
                        >
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-text-tertiary flex items-center gap-1">
                            <item.icon className="w-3 h-3" />
                            {item.label}
                          </span>
                          {item.value === '__COUNTER__' ? (
                            <p className={`text-xl font-bold mt-1 ${item.valueClass}`}>
                              <TimeSavedCounter timeSaved={decision.timeSaved} />
                            </p>
                          ) : (
                            <p className={`text-xl font-bold mt-1 font-mono ${item.valueClass}`}>
                              {item.value}
                            </p>
                          )}
                          {item.sub && (
                            <p className="text-[11px] text-text-tertiary mt-0.5 line-through decoration-rose-accent/50">
                              {item.sub}
                            </p>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  ))}
                </div>

                {/* Adjustment reason callout */}
                {decision.adjustmentReason && revealedDetails >= detailItems.length && (
                  <motion.div
                    className="mx-6 mb-6 bg-amber-accent/5 border border-amber-accent/20 rounded-lg p-4"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25, delay: 0.15 }}
                  >
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-accent mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-accent">
                          Adjustment Reason
                        </span>
                        <p className="text-sm text-text-secondary mt-1 leading-relaxed">
                          {decision.adjustmentReason}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── WHAT HAPPENS NEXT ── */}
          <AnimatePresence>
            {phase === 'nextsteps' && (
              <motion.div
                className="mt-6 w-full bg-bg-card border border-border-card rounded-xl overflow-hidden"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 22 }}
              >
                <div className="px-6 py-3 border-b border-border-card">
                  <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    What Happens Next
                  </span>
                </div>

                <div className="p-6 space-y-3">
                  {decision.nextSteps.map((step, i) => {
                    const StepIcon = getStepIcon(step.icon);
                    return (
                      <AnimatePresence key={i}>
                        {i < revealedSteps && (
                          <motion.div
                            className="flex items-center gap-3 p-3 bg-bg-secondary/50 rounded-lg border border-border-card/30"
                            initial={{ opacity: 0, x: -20, scale: 0.97 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            transition={{
                              type: 'spring',
                              stiffness: 350,
                              damping: 25,
                            }}
                          >
                            <div className="w-8 h-8 rounded-lg bg-sky-accent/10 flex items-center justify-center shrink-0">
                              <StepIcon className="w-4 h-4 text-sky-accent" />
                            </div>
                            <p className="text-sm text-text-primary">{step.action}</p>
                            <motion.div
                              className="ml-auto"
                              initial={{ opacity: 0, scale: 0 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 20, delay: 0.2 }}
                            >
                              <CheckCircle className="w-4 h-4 text-emerald-accent" />
                            </motion.div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
