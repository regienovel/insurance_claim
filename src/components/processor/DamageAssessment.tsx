'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  Camera,
  BarChart3,
  AlertTriangle,
  Clock,
  TrendingDown,
  Scan,
  Crosshair,
  ShieldAlert,
} from 'lucide-react';
import { type Claim } from '@/lib/engine/claimGenerator';
import {
  assessDamage,
  type DamageAssessment as DamageAssessmentType,
} from '@/lib/engine/damageAssessor';
import { formatCurrency } from '@/lib/utils/formatters';
import VehicleDiagram, { type DiagramDamageZone } from '@/components/shared/VehicleDiagram';

interface DamageAssessmentProps {
  claim: Claim;
  onComplete: (assessment: DamageAssessmentType) => void;
}

const severityConfig = {
  minor: { bg: 'bg-emerald-accent/15', text: 'text-emerald-accent', label: 'Minor', color: '#059669' },
  moderate: { bg: 'bg-amber-accent/15', text: 'text-amber-accent', label: 'Moderate', color: '#F59E0B' },
  severe: { bg: 'bg-rose-accent/15', text: 'text-rose-accent', label: 'Severe', color: '#E11D48' },
} as const;

const overallSeverityConfig: Record<string, { bg: string; text: string; bar: string; pct: string }> = {
  Minor: { bg: 'bg-emerald-accent/15', text: 'text-emerald-accent', bar: 'bg-emerald-accent', pct: '25%' },
  Moderate: { bg: 'bg-amber-accent/15', text: 'text-amber-accent', bar: 'bg-amber-accent', pct: '50%' },
  'Moderate-Severe': { bg: 'bg-orange-500/15', text: 'text-orange-400', bar: 'bg-orange-500', pct: '75%' },
  Severe: { bg: 'bg-rose-accent/15', text: 'text-rose-accent', bar: 'bg-rose-accent', pct: '95%' },
};

// ── Animated cost counter ──────────────────────────────────────────────
function CostCounter({ value, delay = 0 }: { value: number; delay?: number }) {
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 60, damping: 20 });
  const display = useTransform(spring, (v) =>
    `GH₵ ${Math.round(v).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  );
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const timeout = setTimeout(() => mv.set(value), delay * 1000);
    return () => clearTimeout(timeout);
  }, [value, delay, mv]);

  useEffect(() => {
    const unsubscribe = display.on('change', (v) => {
      if (ref.current) ref.current.textContent = v;
    });
    return unsubscribe;
  }, [display]);

  return <span ref={ref} className="font-mono">GH₵ 0.00</span>;
}

// ── Scanning status indicator ──────────────────────────────────────────
function ScanStatus({ phase }: { phase: 'scanning' | 'analyzing' | 'comparing' | 'complete' }) {
  const labels = {
    scanning: 'Scanning vehicle damage...',
    analyzing: 'Analyzing damage severity...',
    comparing: 'Cross-referencing market data...',
    complete: 'Assessment complete',
  };
  const isComplete = phase === 'complete';

  return (
    <motion.div
      className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
        isComplete
          ? 'bg-emerald-accent/10 text-emerald-accent'
          : 'bg-sky-accent/10 text-sky-accent'
      }`}
      key={phase}
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      {isComplete ? (
        <motion.div
          className="w-2 h-2 rounded-full bg-emerald-accent"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 20 }}
        />
      ) : (
        <motion.div
          className="w-2 h-2 rounded-full bg-sky-accent"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}
      {labels[phase]}
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
export default function DamageAssessment({ claim, onComplete }: DamageAssessmentProps) {
  const [revealedZones, setRevealedZones] = useState(0);
  const [revealedRows, setRevealedRows] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [showVarianceWarning, setShowVarianceWarning] = useState(false);
  const [showMarket, setShowMarket] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [scanPhase, setScanPhase] = useState<'scanning' | 'analyzing' | 'comparing' | 'complete'>('scanning');

  const assessment = useMemo(() => assessDamage(claim), [claim]);
  const isFlagged = Math.abs(assessment.variancePercent) > 25;

  // Build diagram zones for VehicleDiagram — feed ALL zones, diagram handles its own reveal
  const diagramZones = useMemo<DiagramDamageZone[]>(
    () =>
      assessment.zones.map((z) => ({
        id: z.id,
        component: z.component,
        severity: z.severity,
        position: z.position, // VehicleDiagram now expects 0-100 percentages
        label: `${z.component}: ${z.damageType}`,
        confidence: z.confidence,
      })),
    [assessment.zones],
  );

  // ── Orchestrate the reveal timeline ─────────────────────────────────
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const zoneDelay = 600; // ms between each zone reveal on diagram
    const zoneCount = assessment.zones.length;

    // Phase 1: zones reveal on diagram (handled by VehicleDiagram stagger)
    // Track zone count locally too for the counter
    assessment.zones.forEach((_, i) => {
      timers.push(setTimeout(() => setRevealedZones(i + 1), 400 + i * zoneDelay));
    });

    // Phase 2: switch to "analyzing" after zones done
    const afterZones = 400 + zoneCount * zoneDelay + 200;
    timers.push(setTimeout(() => setScanPhase('analyzing'), afterZones));

    // Phase 3: table rows build one by one
    const tableStart = afterZones + 400;
    assessment.zones.forEach((_, i) => {
      timers.push(setTimeout(() => setRevealedRows(i + 1), tableStart + i * 350));
    });

    // Phase 4: show summary with cost counting
    const afterTable = tableStart + zoneCount * 350 + 300;
    timers.push(setTimeout(() => {
      setShowSummary(true);
      setScanPhase('comparing');
    }, afterTable));

    // Phase 5: variance warning if flagged
    if (isFlagged) {
      timers.push(setTimeout(() => setShowVarianceWarning(true), afterTable + 800));
    }

    // Phase 6: market comparison
    timers.push(setTimeout(() => {
      setShowMarket(true);
      setScanPhase('complete');
    }, afterTable + (isFlagged ? 1400 : 600)));

    return () => timers.forEach(clearTimeout);
  }, [assessment.zones, isFlagged]);

  // ── Timer ───────────────────────────────────────────────────────────
  useEffect(() => {
    const t = setInterval(() => setElapsedTime((p) => p + 0.1), 100);
    return () => clearInterval(t);
  }, []);

  // ── Auto-advance ────────────────────────────────────────────────────
  useEffect(() => {
    if (showMarket) {
      const t = setTimeout(() => onComplete(assessment), 2500);
      return () => clearTimeout(t);
    }
  }, [showMarket, onComplete, assessment]);

  const varianceColor =
    Math.abs(assessment.variancePercent) > 50
      ? 'text-rose-accent'
      : Math.abs(assessment.variancePercent) > 25
        ? 'text-amber-accent'
        : 'text-emerald-accent';

  const sevCfg = overallSeverityConfig[assessment.overallSeverity] ?? overallSeverityConfig['Moderate'];

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ────────────── LEFT PANEL — Vehicle Diagram ────────────── */}
        <motion.div
          className="bg-bg-card border border-border-card rounded-xl overflow-hidden"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 25 }}
        >
          <div className="px-5 py-3 border-b border-border-card flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-sky-accent" />
              <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Vehicle Damage Analysis
              </span>
            </div>
            <ScanStatus phase={scanPhase} />
          </div>

          <div className="p-5">
            {/* Diagram with analysis grid overlay feel */}
            <div className="relative bg-bg-secondary/50 rounded-lg p-4 border border-border-card/50 overflow-hidden">
              {/* Animated scan sweep across the diagram */}
              <AnimatePresence>
                {scanPhase === 'scanning' && (
                  <motion.div
                    className="absolute inset-0 pointer-events-none z-20"
                    initial={{ x: '-100%' }}
                    animate={{ x: '100%' }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
                  >
                    <div
                      className="h-full w-1/3"
                      style={{
                        background:
                          'linear-gradient(90deg, transparent, rgba(14,165,233,0.06), rgba(14,165,233,0.1), rgba(14,165,233,0.06), transparent)',
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <VehicleDiagram
                damageZones={diagramZones}
                revealDelay={400}
                stagger={600}
              />

              {/* Zone count indicator */}
              <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-bg-primary/80 backdrop-blur-sm rounded-full px-2.5 py-1">
                <Crosshair className="w-3 h-3 text-sky-accent" />
                <span className="text-[11px] font-medium text-text-secondary">
                  <span className="text-sky-accent font-bold">{revealedZones}</span>/{assessment.zones.length} zones
                </span>
              </div>
            </div>

            {/* Overall severity bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                  Overall Severity
                </span>
                <AnimatePresence>
                  {revealedZones >= assessment.zones.length && (
                    <motion.span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${sevCfg.bg} ${sevCfg.text}`}
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    >
                      {assessment.overallSeverity}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <div className="h-2.5 bg-bg-secondary rounded-full overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${sevCfg.bar}`}
                  initial={{ width: '0%' }}
                  animate={{ width: revealedZones >= assessment.zones.length ? sevCfg.pct : '0%' }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
              </div>
            </div>

            {/* Zone legend chips */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {assessment.zones.slice(0, revealedZones).map((zone, i) => {
                const sc = severityConfig[zone.severity];
                return (
                  <motion.div
                    key={zone.id}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-medium ${sc.bg} ${sc.text}`}
                    initial={{ opacity: 0, scale: 0.8, x: -6 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25, delay: i * 0.05 }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: sc.color }} />
                    {zone.component}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* ────────────── RIGHT PANEL — Assessment Report ────────────── */}
        <motion.div
          className="bg-bg-card border border-border-card rounded-xl overflow-hidden flex flex-col"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 25, delay: 0.12 }}
        >
          <div className="px-5 py-3 border-b border-border-card flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-gold-accent" />
            <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Assessment Report
            </span>
          </div>

          <div className="p-5 flex-1 overflow-y-auto">
            {/* ── Damage breakdown table ── */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-card">
                    {['Component', 'Damage', 'Severity', 'Action', 'Est. Cost'].map((h, i) => (
                      <th
                        key={h}
                        className={`text-[10px] font-semibold uppercase tracking-wider text-text-tertiary pb-2.5 pr-2 ${
                          i === 4 ? 'text-right pr-0' : i === 2 ? 'text-center' : 'text-left'
                        }`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {assessment.zones.map((zone, index) => {
                    const sc = severityConfig[zone.severity];
                    const visible = index < revealedRows;
                    return (
                      <AnimatePresence key={zone.id}>
                        {visible && (
                          <motion.tr
                            className="border-b border-border-card/40"
                            initial={{ opacity: 0, x: 15 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                          >
                            <td className="py-2.5 pr-2 text-text-primary font-medium text-xs">
                              {zone.component}
                            </td>
                            <td className="py-2.5 pr-2 text-text-secondary text-xs">{zone.damageType}</td>
                            <td className="py-2.5 pr-2 text-center">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${sc.bg} ${sc.text}`}
                              >
                                {sc.label}
                              </span>
                            </td>
                            <td className="py-2.5 pr-2 text-text-secondary text-xs capitalize">{zone.action}</td>
                            <td className="py-2.5 text-right text-text-primary text-xs font-medium">
                              <CostCounter value={zone.estimatedCost} delay={0.15} />
                            </td>
                          </motion.tr>
                        )}
                      </AnimatePresence>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* ── Summary section — costs counting up ── */}
            <AnimatePresence>
              {showSummary && (
                <motion.div
                  className="mt-5 space-y-3"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 25 }}
                >
                  <div className="bg-bg-secondary/50 rounded-lg p-4 border border-border-card/50 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
                        <Scan className="w-3.5 h-3.5 text-sky-accent" />
                        AI Estimated Total
                      </span>
                      <span className="text-lg font-bold text-text-primary">
                        <CostCounter value={assessment.totalEstimate} delay={0.3} />
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-medium text-text-secondary">Claimed Amount</span>
                      <span className="text-lg font-bold text-gold-accent font-mono">
                        {formatCurrency(assessment.claimedAmount)}
                      </span>
                    </div>
                    <div className="h-px bg-border-card" />
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
                        {assessment.variance > 0 ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-accent" />
                        ) : (
                          <TrendingDown className="w-3.5 h-3.5 text-emerald-accent" />
                        )}
                        Variance
                      </span>
                      <span className={`text-lg font-bold font-mono ${varianceColor}`}>
                        {assessment.variance > 0 ? '+' : ''}
                        <CostCounter value={Math.abs(assessment.variance)} delay={0.6} />
                        <span className="text-xs ml-1.5 font-semibold">
                          ({Math.abs(assessment.variancePercent).toFixed(1)}%{' '}
                          {assessment.variance > 0 ? 'over-claim' : 'under'})
                        </span>
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Variance warning callout — dramatic amber pulse ── */}
            <AnimatePresence>
              {showVarianceWarning && isFlagged && (
                <motion.div
                  className="mt-3 relative overflow-hidden rounded-lg"
                  initial={{ opacity: 0, scale: 0.95, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                >
                  {/* Pulsing amber border glow */}
                  <motion.div
                    className="absolute inset-0 rounded-lg pointer-events-none"
                    style={{
                      boxShadow: '0 0 15px rgba(245,158,11,0.3), inset 0 0 15px rgba(245,158,11,0.05)',
                    }}
                    animate={{
                      boxShadow: [
                        '0 0 15px rgba(245,158,11,0.3), inset 0 0 15px rgba(245,158,11,0.05)',
                        '0 0 25px rgba(245,158,11,0.5), inset 0 0 25px rgba(245,158,11,0.1)',
                        '0 0 15px rgba(245,158,11,0.3), inset 0 0 15px rgba(245,158,11,0.05)',
                      ],
                    }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <div className="relative bg-amber-accent/8 border-2 border-amber-accent/40 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <motion.div
                        animate={{ rotate: [0, -8, 8, -4, 0] }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                      >
                        <ShieldAlert className="w-5 h-5 text-amber-accent flex-shrink-0 mt-0.5" />
                      </motion.div>
                      <div>
                        <p className="text-sm font-semibold text-amber-accent">
                          Over-Claim Detected — {Math.abs(assessment.variancePercent).toFixed(1)}% Above AI
                          Estimate
                        </p>
                        <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                          The claimed amount of{' '}
                          <span className="font-semibold text-gold-accent">
                            {formatCurrency(assessment.claimedAmount)}
                          </span>{' '}
                          exceeds the AI damage estimate of{' '}
                          <span className="font-semibold text-text-primary">
                            {formatCurrency(assessment.totalEstimate)}
                          </span>{' '}
                          by{' '}
                          <span className="font-semibold text-amber-accent">
                            {formatCurrency(Math.abs(assessment.variance))}
                          </span>
                          . This variance exceeds the 25% threshold and will be flagged for review in the
                          fraud analysis stage.
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Market comparison ── */}
            <AnimatePresence>
              {showMarket && (
                <motion.div
                  className="mt-3 bg-sky-accent/5 rounded-lg p-3.5 border border-sky-accent/20"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                >
                  <p className="text-xs text-sky-accent leading-relaxed">
                    <span className="font-semibold">Market Validation:</span> AI cross-referenced with{' '}
                    <span className="font-bold">{assessment.marketComparison.quotes.toLocaleString()}</span>{' '}
                    repair quotes in {assessment.marketComparison.region}. Estimated fair range:{' '}
                    <span className="font-semibold font-mono">
                      {formatCurrency(assessment.marketComparison.range[0])} —{' '}
                      {formatCurrency(assessment.marketComparison.range[1])}
                    </span>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* ────────────── BOTTOM BAR ────────────── */}
      <motion.div
        className="mt-6 bg-bg-card border border-border-card rounded-xl px-6 py-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 25, delay: 0.25 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-sky-accent" />
            <span className="text-sm text-text-secondary">
              AI assessment time:{' '}
              <span className="font-bold text-sky-accent">{elapsedTime.toFixed(1)} seconds</span>
            </span>
          </div>
          <div className="text-sm text-text-tertiary">
            Manual assessor time:{' '}
            <span className="font-medium text-text-secondary line-through decoration-rose-accent/60">
              2–3 business days
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
