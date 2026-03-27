'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import {
  X,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock,
  Shield,
  Brain,
  ChevronRight,
} from 'lucide-react';
import type { FraudCase, FraudSignal } from '@/lib/data/fraudCases';
import { formatCurrency } from '@/lib/utils/formatters';

interface FraudCaseDetailProps {
  fraudCase: FraudCase;
  onClose: () => void;
}

const statusConfig: Record<FraudSignal['status'], { Icon: React.ElementType; color: string; bg: string; label: string; border: string }> = {
  pass: { Icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10', label: 'PASS', border: 'border-emerald-500/20' },
  flag: { Icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10', label: 'FLAG', border: 'border-amber-500/20' },
  critical: { Icon: XCircle, color: 'text-rose-400', bg: 'bg-rose-500/10', label: 'CRITICAL', border: 'border-rose-500/20' },
};

// Animated savings counter
function SavingsCounter({ target }: { target: number }) {
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 50, damping: 20 });
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const t = setTimeout(() => mv.set(target), 400);
    return () => clearTimeout(t);
  }, [mv, target]);

  useEffect(() => {
    const unsub = spring.on('change', (v) => {
      if (ref.current) {
        ref.current.textContent = `GH₵ ${Math.round(v).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      }
    });
    return unsub;
  }, [spring]);

  return <span ref={ref}>GH₵ 0.00</span>;
}

// Timeline dot colour based on event text
function getTimelineDotStyle(event: string): { ring: string; dot: string } {
  const lower = event.toLowerCase();
  if (lower.includes('declined') || lower.includes('fraud') || lower.includes('blocked') || lower.includes('frozen'))
    return { ring: 'border-rose-500', dot: 'bg-rose-500' };
  if (lower.includes('ai') || lower.includes('alert') || lower.includes('flagged') || lower.includes('analysis') || lower.includes('anomaly') || lower.includes('match') || lower.includes('check') || lower.includes('benchmark') || lower.includes('cohort'))
    return { ring: 'border-sky-500', dot: 'bg-sky-500' };
  if (lower.includes('approved') || lower.includes('fast-tracked') || lower.includes('legitimate') || lower.includes('adjusted'))
    return { ring: 'border-emerald-500', dot: 'bg-emerald-500' };
  return { ring: 'border-text-tertiary', dot: 'bg-text-tertiary' };
}

export default function FraudCaseDetail({ fraudCase, onClose }: FraudCaseDetailProps) {
  // Track which timeline section is expanded
  const [activeSection, setActiveSection] = useState<'story' | 'timeline' | 'signals' | 'details'>('story');

  return (
    <AnimatePresence>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          key="modal"
          initial={{ opacity: 0, scale: 0.92, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-2xl border border-border-card bg-bg-secondary shadow-2xl flex flex-col"
        >
          {/* ── Sticky header ── */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border-card bg-bg-secondary/95 backdrop-blur-sm shrink-0">
            <div className="flex items-center gap-3">
              <span className="text-3xl" role="img" aria-label={fraudCase.title}>{fraudCase.icon}</span>
              <div>
                <h2 className="text-xl font-bold text-text-primary">{fraudCase.title}</h2>
                <span className="text-xs text-text-tertiary font-mono">{fraudCase.id}</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-white/5 transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* ── Section tabs ── */}
          <div className="flex border-b border-border-card shrink-0 px-6 gap-1">
            {[
              { key: 'story' as const, label: 'The Story' },
              { key: 'timeline' as const, label: 'Timeline' },
              { key: 'signals' as const, label: 'AI Signals' },
              { key: 'details' as const, label: 'Case Details' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveSection(tab.key)}
                className={`relative px-4 py-2.5 text-sm font-medium transition-colors ${
                  activeSection === tab.key ? 'text-text-primary' : 'text-text-tertiary hover:text-text-secondary'
                }`}
              >
                {tab.label}
                {activeSection === tab.key && (
                  <motion.div
                    layoutId="fraud-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-accent rounded-full"
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* ── Scrollable content ── */}
          <div className="flex-1 overflow-y-auto p-6">
            <AnimatePresence mode="wait">
              {/* ─── THE STORY ─── */}
              {activeSection === 'story' && (
                <motion.div
                  key="story"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {/* What Happened */}
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-text-tertiary mb-3">
                      <ChevronRight className="w-4 h-4 text-sky-accent" />
                      What Happened
                    </h3>
                    <p className="text-sm text-text-secondary leading-relaxed">
                      {fraudCase.fullStory}
                    </p>
                  </div>

                  {/* What AI Detected */}
                  <div className="bg-sky-accent/5 border border-sky-accent/20 rounded-xl p-5">
                    <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-sky-accent mb-3">
                      <Brain className="w-4 h-4" />
                      How AI Caught It
                    </h3>
                    <p className="text-sm text-sky-300/80 leading-relaxed">
                      {fraudCase.aiDetectionMethod}
                    </p>
                  </div>

                  {/* Outcome */}
                  <div className="bg-rose-accent/5 border border-rose-accent/20 rounded-xl p-5">
                    <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-rose-400 mb-3">
                      <Shield className="w-4 h-4" />
                      Outcome
                    </h3>
                    <p className="text-sm text-text-secondary leading-relaxed">
                      {fraudCase.timeline[fraudCase.timeline.length - 1]?.detail}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* ─── TIMELINE ─── */}
              {activeSection === 'timeline' && (
                <motion.div
                  key="timeline"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="relative pl-8">
                    {/* Vertical connector */}
                    <div className="absolute left-[11px] top-3 bottom-3 w-px bg-border-card" />

                    <div className="space-y-1">
                      {fraudCase.timeline.map((evt, i) => {
                        const dot = getTimelineDotStyle(evt.event);
                        const isAI = evt.event.toLowerCase().includes('ai') || evt.event.toLowerCase().includes('alert') || evt.event.toLowerCase().includes('flag') || evt.event.toLowerCase().includes('anomaly') || evt.event.toLowerCase().includes('match') || evt.event.toLowerCase().includes('analysis') || evt.event.toLowerCase().includes('cohort') || evt.event.toLowerCase().includes('check') || evt.event.toLowerCase().includes('benchmark');
                        const isBad = evt.event.toLowerCase().includes('decline') || evt.event.toLowerCase().includes('fraud') || evt.event.toLowerCase().includes('blocked') || evt.event.toLowerCase().includes('frozen');

                        return (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -15 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 25, delay: i * 0.06 }}
                            className={`relative py-3 px-4 rounded-lg ${
                              isAI ? 'bg-sky-accent/5 border border-sky-accent/10' :
                              isBad ? 'bg-rose-accent/5 border border-rose-accent/10' :
                              'bg-transparent border border-transparent'
                            }`}
                          >
                            {/* Dot */}
                            <div className={`absolute -left-8 top-4 w-[22px] h-[22px] rounded-full border-2 ${dot.ring} bg-bg-secondary flex items-center justify-center`}>
                              <div className={`w-2 h-2 rounded-full ${dot.dot}`} />
                            </div>

                            <div className="flex items-start gap-3 flex-wrap">
                              <span className="text-[11px] font-mono text-text-tertiary whitespace-nowrap pt-0.5 min-w-[120px]">
                                <Clock className="w-3 h-3 inline mr-1 opacity-50" />
                                {evt.date}
                              </span>
                              <div className="flex-1 min-w-0">
                                <span className="text-sm font-semibold text-text-primary">{evt.event}</span>
                                <p className="text-sm text-text-secondary mt-0.5">{evt.detail}</p>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ─── AI SIGNALS ─── */}
              {activeSection === 'signals' && (
                <motion.div
                  key="signals"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-2.5"
                >
                  {/* Sort: critical first, then flag, then pass */}
                  {[...fraudCase.signals]
                    .sort((a, b) => {
                      const order = { critical: 0, flag: 1, pass: 2 };
                      return order[a.status] - order[b.status];
                    })
                    .map((signal, i) => {
                      const cfg = statusConfig[signal.status];
                      return (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ type: 'spring', stiffness: 300, damping: 25, delay: i * 0.05 }}
                          className={`flex items-start gap-3 p-4 rounded-xl ${cfg.bg} border ${cfg.border}`}
                        >
                          <cfg.Icon className={`w-5 h-5 ${cfg.color} shrink-0 mt-0.5`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold text-text-primary">{signal.signal}</span>
                              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${cfg.bg} ${cfg.color}`}>
                                {cfg.label}
                              </span>
                            </div>
                            <p className="text-xs text-text-secondary mt-1 leading-relaxed">{signal.detail}</p>
                          </div>
                        </motion.div>
                      );
                    })}
                </motion.div>
              )}

              {/* ─── CASE DETAILS ─── */}
              {activeSection === 'details' && (
                <motion.div
                  key="details"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { label: 'Claim ID(s)', value: fraudCase.claimDetails.claimIds.join(', ') },
                      { label: 'Policyholder(s)', value: fraudCase.claimDetails.policyholders.join(', ') },
                      { label: 'Insurer', value: fraudCase.claimDetails.insurer },
                      { label: 'Policy Type', value: fraudCase.claimDetails.policyType },
                      { label: 'Vehicle(s)', value: fraudCase.claimDetails.vehicles.join('; ') },
                      { label: 'Location', value: fraudCase.claimDetails.location },
                      { label: 'Claimed Amount', value: formatCurrency(fraudCase.claimDetails.claimedAmount) },
                      {
                        label: 'Actual Damage',
                        value:
                          fraudCase.claimDetails.actualDamage !== null
                            ? formatCurrency(fraudCase.claimDetails.actualDamage)
                            : 'None / Fabricated',
                      },
                    ].map((item, i) => (
                      <motion.div
                        key={item.label}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="p-3 rounded-lg bg-bg-card/50 border border-border-card/40"
                      >
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-text-tertiary mb-0.5">
                          {item.label}
                        </span>
                        <span className="text-sm text-text-primary break-words">{item.value}</span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Bottom bar — savings ── */}
          <div className="shrink-0 border-t border-border-card px-6 py-4 bg-bg-secondary/95 backdrop-blur-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-accent" />
              <span className="text-sm text-text-secondary">Fraud prevented by AI</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-medium uppercase tracking-wider text-gold-accent/70">Amount Saved</span>
              <span className="text-2xl font-bold text-gold-accent">
                <SavingsCounter target={fraudCase.amountSaved} />
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
