'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Clock, Users, Shield, AlertTriangle, Smile, DollarSign } from 'lucide-react';

interface Metric {
  name: string;
  beforeLabel: string;
  afterLabel: string;
  beforePercent: number;
  afterPercent: number;
  improvement: string;
  icon: React.ReactNode;
  invertBar?: boolean; // true when lower is better (false positives, fraud losses)
}

const metrics: Metric[] = [
  {
    name: 'Avg Claim Processing Time',
    beforeLabel: '8.3 days',
    afterLabel: '42 minutes',
    beforePercent: 100,
    afterPercent: 3.5,
    improvement: '285x faster',
    icon: <Clock className="w-5 h-5" />,
    invertBar: true,
  },
  {
    name: 'Claims Per Adjuster / Day',
    beforeLabel: '8',
    afterLabel: '47',
    beforePercent: 17,
    afterPercent: 100,
    improvement: '5.9x more',
    icon: <Users className="w-5 h-5" />,
  },
  {
    name: 'Fraud Detection Rate',
    beforeLabel: '12%',
    afterLabel: '89%',
    beforePercent: 13.5,
    afterPercent: 100,
    improvement: '7.4x better',
    icon: <Shield className="w-5 h-5" />,
  },
  {
    name: 'False Positive Rate',
    beforeLabel: '23%',
    afterLabel: '4.2%',
    beforePercent: 100,
    afterPercent: 18.3,
    improvement: '5.5x fewer',
    icon: <AlertTriangle className="w-5 h-5" />,
    invertBar: true,
  },
  {
    name: 'Customer Satisfaction',
    beforeLabel: '62%',
    afterLabel: '94%',
    beforePercent: 66,
    afterPercent: 100,
    improvement: '+32 points',
    icon: <Smile className="w-5 h-5" />,
  },
  {
    name: 'Annual Fraud Losses',
    beforeLabel: 'GH\u20B5 4.2M',
    afterLabel: 'GH\u20B5 680K',
    beforePercent: 100,
    afterPercent: 16.2,
    improvement: '84% reduction',
    icon: <DollarSign className="w-5 h-5" />,
    invertBar: true,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' as const },
  },
};

export default function BeforeAfterComparison() {
  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-50px' }}
    >
      {metrics.map((metric, index) => (
        <motion.div
          key={metric.name}
          variants={cardVariants}
          className="bg-bg-card border border-border-card rounded-xl p-5 flex flex-col gap-4"
        >
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="text-sky-accent">{metric.icon}</div>
            <h3 className="text-text-primary text-sm font-semibold tracking-wide">
              {metric.name}
            </h3>
          </div>

          {/* Before bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Before
              </span>
              <span className="text-sm font-semibold text-rose-accent">
                {metric.beforeLabel}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-bg-secondary overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: 'linear-gradient(90deg, #E11D48 0%, #E11D4899 100%)',
                }}
                initial={{ width: 0 }}
                whileInView={{ width: `${metric.beforePercent}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.12 + 0.3, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* After bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                After (AI)
              </span>
              <span className="text-sm font-semibold text-emerald-accent">
                {metric.afterLabel}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-bg-secondary overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: 'linear-gradient(90deg, #059669 0%, #05966999 100%)',
                }}
                initial={{ width: 0 }}
                whileInView={{ width: `${metric.afterPercent}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.12 + 0.6, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Improvement badge */}
          <motion.div
            className="flex justify-end"
            initial={{ opacity: 0, scale: 0.7 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{
              duration: 0.35,
              delay: index * 0.12 + 1.1,
              type: 'spring',
              stiffness: 300,
              damping: 20,
            }}
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-accent/15 text-emerald-accent text-xs font-semibold border border-emerald-accent/30">
              {metric.invertBar ? (
                <TrendingDown className="w-3.5 h-3.5" />
              ) : (
                <TrendingUp className="w-3.5 h-3.5" />
              )}
              {metric.improvement}
            </span>
          </motion.div>
        </motion.div>
      ))}
    </motion.div>
  );
}
