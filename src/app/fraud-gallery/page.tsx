'use client';

import { useState, useMemo } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import { Shield, TrendingUp, Eye, Crosshair } from 'lucide-react';
import { fraudCases } from '@/lib/data/fraudCases';
import type { FraudCase } from '@/lib/data/fraudCases';
import { formatCurrency } from '@/lib/utils/formatters';
import { staggerContainer } from '@/lib/utils/animations';
import FraudCaseCard from '@/components/fraud-gallery/FraudCaseCard';
import FraudCaseDetail from '@/components/fraud-gallery/FraudCaseDetail';
import { useEffect, useRef } from 'react';

const totalSavings = fraudCases.reduce((sum, c) => sum + c.amountSaved, 0);

// Animated counter for the total savings hero number
function GoldCounter({ target }: { target: number }) {
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 30, damping: 18 });
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const t = setTimeout(() => mv.set(target), 600);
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

export default function FraudGalleryPage() {
  const [selectedCase, setSelectedCase] = useState<FraudCase | null>(null);

  // Sort by savings amount — highest first
  const sortedCases = useMemo(
    () => [...fraudCases].sort((a, b) => b.amountSaved - a.amountSaved),
    [],
  );

  const totalCritical = fraudCases.reduce(
    (sum, c) => sum + c.signals.filter((s) => s.status === 'critical').length,
    0,
  );

  return (
    <div className="min-h-screen bg-bg-primary px-4 py-10 sm:px-6 lg:px-8">
      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 25 }}
        className="max-w-7xl mx-auto text-center mb-14"
      >
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="h-px flex-1 max-w-[80px] bg-gradient-to-r from-transparent to-border-card" />
          <Shield className="w-6 h-6 text-gold-accent" />
          <div className="h-px flex-1 max-w-[80px] bg-gradient-to-l from-transparent to-border-card" />
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-text-primary mb-3">
          Wall of Wins
        </h1>
        <p className="text-base text-text-secondary max-w-2xl mx-auto">
          Every card is a fraud the AI caught before payout. Sorted by savings — the biggest wins first.
        </p>

        {/* Hero savings counter */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 150, damping: 20, delay: 0.3 }}
          className="mt-8 inline-flex flex-col items-center gap-2 px-12 py-6 rounded-2xl border-2 border-gold-accent/30 bg-gold-accent/5 relative overflow-hidden"
        >
          {/* Subtle animated glow */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{
              boxShadow: [
                'inset 0 0 30px rgba(212,168,67,0.05)',
                'inset 0 0 50px rgba(212,168,67,0.1)',
                'inset 0 0 30px rgba(212,168,67,0.05)',
              ],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
          <span className="text-[11px] font-semibold uppercase tracking-widest text-gold-accent/70">
            Total Fraud Prevented
          </span>
          <span className="text-4xl sm:text-5xl font-bold text-gold-accent relative">
            <GoldCounter target={totalSavings} />
          </span>
        </motion.div>

        {/* Quick stats row */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-6 text-sm text-text-secondary"
        >
          <span className="flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-sky-accent" />
            <span className="font-semibold text-text-primary">{fraudCases.length}</span> cases detected
          </span>
          <span className="flex items-center gap-1.5">
            <Crosshair className="w-4 h-4 text-rose-accent" />
            <span className="font-semibold text-text-primary">{totalCritical}</span> critical signals
          </span>
          <span className="flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-accent" />
            <span className="font-semibold text-emerald-accent">89%</span> detection rate
          </span>
        </motion.div>
      </motion.div>

      {/* ── Cards Grid — sorted by savings ── */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {sortedCases.map((fraudCase, i) => (
          <FraudCaseCard
            key={fraudCase.id}
            fraudCase={fraudCase}
            onClick={() => setSelectedCase(fraudCase)}
            index={i}
          />
        ))}
      </motion.div>

      {/* ── Bottom summary ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="max-w-7xl mx-auto mt-12"
      >
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 px-6 py-4 rounded-xl border border-border-card bg-bg-card/50 text-sm text-text-secondary">
          <span>
            <span className="font-semibold text-text-primary">{fraudCases.length}</span> fraud patterns detected
          </span>
          <span className="hidden sm:inline text-border-card">|</span>
          <span>
            <span className="font-semibold text-gold-accent">{formatCurrency(totalSavings)}</span> total savings
          </span>
          <span className="hidden sm:inline text-border-card">|</span>
          <span>
            <span className="font-semibold text-emerald-accent">89%</span> detection rate
          </span>
        </div>
      </motion.div>

      {/* ── Detail modal ── */}
      <AnimatePresence>
        {selectedCase && (
          <FraudCaseDetail
            fraudCase={selectedCase}
            onClose={() => setSelectedCase(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
