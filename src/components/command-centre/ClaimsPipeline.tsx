'use client';

import { motion } from 'framer-motion';
import {
  FileText,
  ScanSearch,
  Camera,
  ShieldCheck,
  CheckCircle2,
  Banknote,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import { staggerContainer, fadeIn } from '@/lib/utils/animations';

interface PipelineStage {
  label: string;
  count: number;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  dropped?: number;
}

const stages: PipelineStage[] = [
  { label: 'SUBMITTED', count: 147, icon: FileText, color: 'text-gray-400', bgColor: 'bg-gray-500/15' },
  { label: 'DOCUMENT SCAN', count: 142, icon: ScanSearch, color: 'text-sky-accent', bgColor: 'bg-sky-accent/15' },
  { label: 'DAMAGE ASSESSMENT', count: 138, icon: Camera, color: 'text-teal-accent', bgColor: 'bg-teal-accent/15' },
  { label: 'FRAUD CHECK', count: 135, icon: ShieldCheck, color: 'text-amber-accent', bgColor: 'bg-amber-accent/15', dropped: 3 },
  { label: 'DECISION', count: 132, icon: CheckCircle2, color: 'text-emerald-accent', bgColor: 'bg-emerald-accent/15', dropped: 3 },
  { label: 'PAYOUT', count: 127, icon: Banknote, color: 'text-gold-accent', bgColor: 'bg-gold-accent/15' },
];

function FlowingDots() {
  return (
    <div className="relative flex items-center justify-center w-12 lg:w-16">
      <ChevronRight className="h-4 w-4 text-text-tertiary" />
      {/* Animated dots flowing along the connector */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute h-1.5 w-1.5 rounded-full bg-sky-accent/60"
          animate={{
            x: [-16, 16],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            delay: i * 0.6,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

export default function ClaimsPipeline() {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="overflow-x-auto"
    >
      <div className="flex items-stretch gap-0 min-w-[900px]">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          return (
            <div key={stage.label} className="flex items-center">
              <motion.div
                variants={fadeIn}
                whileHover={{ scale: 1.04 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                className="relative flex flex-col items-center gap-2 rounded-xl border border-border-card bg-bg-card px-5 py-5 cursor-pointer hover:border-sky-accent/30 transition-colors min-w-[130px]"
              >
                {/* Icon */}
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${stage.bgColor}`}>
                  <Icon className={`h-5 w-5 ${stage.color}`} />
                </div>

                {/* Count */}
                <motion.span
                  className="text-2xl font-bold text-text-primary"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.1 + 0.3, type: 'spring', stiffness: 200, damping: 20 }}
                >
                  {stage.count}
                </motion.span>

                {/* Label */}
                <span className="text-[10px] font-medium uppercase tracking-wider text-text-tertiary text-center leading-tight">
                  {stage.label}
                </span>

                {/* Dropped claims badge */}
                {stage.dropped && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 + 0.5 }}
                    className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full bg-rose-accent/15 px-2 py-0.5"
                  >
                    <AlertTriangle className="h-2.5 w-2.5 text-rose-accent" />
                    <span className="text-[9px] font-semibold text-rose-accent">-{stage.dropped}</span>
                  </motion.div>
                )}

                {/* Active glow for processing stages */}
                {(stage.label === 'DOCUMENT SCAN' || stage.label === 'FRAUD CHECK') && (
                  <motion.div
                    className="absolute inset-0 rounded-xl border-2 border-sky-accent/20"
                    animate={{
                      boxShadow: [
                        '0 0 0px rgba(14, 165, 233, 0)',
                        '0 0 12px rgba(14, 165, 233, 0.15)',
                        '0 0 0px rgba(14, 165, 233, 0)',
                      ],
                    }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}
              </motion.div>

              {/* Connector with flowing dots */}
              {idx < stages.length - 1 && <FlowingDots />}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
