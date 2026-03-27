'use client';

import { motion } from 'framer-motion';
import {
  Camera,
  Ghost,
  Repeat,
  TrendingUp,
  CarFront,
  CloudRain,
  ShieldAlert,
  AlertTriangle,
  Crosshair,
} from 'lucide-react';
import type { FraudCase } from '@/lib/data/fraudCases';
import { formatCurrency } from '@/lib/utils/formatters';

interface FraudCaseCardProps {
  fraudCase: FraudCase;
  onClick: () => void;
  index: number;
}

// Each fraud type gets a unique icon, accent colour, and visual identity
const caseVisuals: Record<
  string,
  {
    Icon: React.ElementType;
    accent: string;        // tailwind text class
    accentHex: string;     // hex for glow
    bg: string;            // gradient classes
    borderGlow: string;    // hover border glow
    tagBg: string;
  }
> = {
  'FRAUD-001': {
    Icon: Camera,
    accent: 'text-rose-400',
    accentHex: '#FB7185',
    bg: 'from-rose-500/15 via-rose-900/10 to-transparent',
    borderGlow: 'hover:border-rose-500/50 hover:shadow-[0_0_25px_-5px_rgba(225,29,72,0.3)]',
    tagBg: 'bg-rose-500/15 text-rose-400',
  },
  'FRAUD-002': {
    Icon: Repeat,
    accent: 'text-amber-400',
    accentHex: '#FBBF24',
    bg: 'from-amber-500/15 via-amber-900/10 to-transparent',
    borderGlow: 'hover:border-amber-500/50 hover:shadow-[0_0_25px_-5px_rgba(245,158,11,0.3)]',
    tagBg: 'bg-amber-500/15 text-amber-400',
  },
  'FRAUD-003': {
    Icon: Ghost,
    accent: 'text-violet-400',
    accentHex: '#A78BFA',
    bg: 'from-violet-500/15 via-violet-900/10 to-transparent',
    borderGlow: 'hover:border-violet-500/50 hover:shadow-[0_0_25px_-5px_rgba(139,92,246,0.3)]',
    tagBg: 'bg-violet-500/15 text-violet-400',
  },
  'FRAUD-004': {
    Icon: TrendingUp,
    accent: 'text-orange-400',
    accentHex: '#FB923C',
    bg: 'from-orange-500/15 via-orange-900/10 to-transparent',
    borderGlow: 'hover:border-orange-500/50 hover:shadow-[0_0_25px_-5px_rgba(249,115,22,0.3)]',
    tagBg: 'bg-orange-500/15 text-orange-400',
  },
  'FRAUD-005': {
    Icon: CarFront,
    accent: 'text-sky-400',
    accentHex: '#38BDF8',
    bg: 'from-sky-500/15 via-sky-900/10 to-transparent',
    borderGlow: 'hover:border-sky-500/50 hover:shadow-[0_0_25px_-5px_rgba(14,165,233,0.3)]',
    tagBg: 'bg-sky-500/15 text-sky-400',
  },
  'FRAUD-006': {
    Icon: CloudRain,
    accent: 'text-teal-400',
    accentHex: '#2DD4BF',
    bg: 'from-teal-500/15 via-teal-900/10 to-transparent',
    borderGlow: 'hover:border-teal-500/50 hover:shadow-[0_0_25px_-5px_rgba(20,184,166,0.3)]',
    tagBg: 'bg-teal-500/15 text-teal-400',
  },
};

const fallbackVisual = {
  Icon: ShieldAlert,
  accent: 'text-rose-400',
  accentHex: '#FB7185',
  bg: 'from-rose-500/15 via-rose-900/10 to-transparent',
  borderGlow: 'hover:border-rose-500/50 hover:shadow-[0_0_25px_-5px_rgba(225,29,72,0.3)]',
  tagBg: 'bg-rose-500/15 text-rose-400',
};

export default function FraudCaseCard({ fraudCase, onClick, index }: FraudCaseCardProps) {
  const vis = caseVisuals[fraudCase.id] ?? fallbackVisual;
  const { Icon } = vis;
  const criticalCount = fraudCase.signals.filter((s) => s.status === 'critical').length;
  const flagCount = fraudCase.signals.filter((s) => s.status === 'flag').length;

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 40, scale: 0.96 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            type: 'spring',
            stiffness: 260,
            damping: 24,
            delay: index * 0.08,
          },
        },
      }}
      whileHover={{ y: -6, transition: { type: 'spring', stiffness: 400, damping: 20 } }}
      onClick={onClick}
      className={`group relative cursor-pointer rounded-xl border border-border-card bg-bg-card overflow-hidden transition-all duration-300 ${vis.borderGlow}`}
    >
      {/* ── Header visual — icon + gradient ── */}
      <div className={`relative h-36 bg-gradient-to-br ${vis.bg} flex items-center justify-center overflow-hidden`}>
        {/* Background pattern — subtle grid */}
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }} />

        {/* Radial glow on hover */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{ background: `radial-gradient(circle at 50% 70%, ${vis.accentHex}15, transparent 65%)` }}
        />

        {/* Icon */}
        <motion.div
          className="relative z-10"
          whileHover={{ scale: 1.1, rotate: 5 }}
          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: `${vis.accentHex}18`, boxShadow: `0 0 30px ${vis.accentHex}20` }}
          >
            <Icon className={`w-8 h-8 ${vis.accent}`} strokeWidth={1.5} />
          </div>
        </motion.div>

        {/* Signal count badges — top right */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {criticalCount > 0 && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-semibold">
              <Crosshair className="w-2.5 h-2.5" />
              {criticalCount}
            </span>
          )}
          {flagCount > 0 && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-semibold">
              <AlertTriangle className="w-2.5 h-2.5" />
              {flagCount}
            </span>
          )}
        </div>

        {/* Case number label — top left */}
        <span className="absolute top-3 left-3 text-[10px] font-mono font-medium text-text-tertiary/60">
          {fraudCase.id}
        </span>
      </div>

      {/* ── Content ── */}
      <div className="p-5 flex flex-col gap-3">
        <h3 className="text-lg font-semibold text-text-primary group-hover:text-white transition-colors">
          {fraudCase.title}
        </h3>

        <p className="text-sm text-text-secondary leading-relaxed line-clamp-3">
          {fraudCase.summary}
        </p>

        {/* ── Savings — large gold text ── */}
        <div className="pt-3 mt-auto border-t border-border-card/60">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-[10px] font-medium uppercase tracking-wider text-text-tertiary block mb-0.5">
                Amount Saved
              </span>
              <span className="text-2xl font-bold text-gold-accent">
                {formatCurrency(fraudCase.amountSaved)}
              </span>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${vis.tagBg}`}>
                {fraudCase.aiDetectionMethod.split('.')[0].split(' ').slice(0, 3).join(' ')}
              </span>
              <span className={`text-xs font-medium ${vis.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}>
                View Analysis →
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
