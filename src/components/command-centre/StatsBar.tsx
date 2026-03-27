'use client';

import { motion } from 'framer-motion';
import { Activity, Brain, Clock, ShieldAlert, TrendingUp } from 'lucide-react';
import AnimatedCounter from '@/components/shared/AnimatedCounter';
import { useDemoStore } from '@/lib/store/demoStore';
import { staggerContainer, fadeIn } from '@/lib/utils/animations';

const stats = [
  {
    key: 'claimsToday',
    label: 'Claims Today',
    icon: Activity,
    iconColor: 'text-sky-accent',
    iconBg: 'bg-sky-accent/15',
    value: (s: { claimsToday: number }) => s.claimsToday,
    prefix: '',
    suffix: '',
    decimals: 0,
    trend: '\u2191 12%',
    trendColor: 'text-emerald-accent',
  },
  {
    key: 'aiProcessed',
    label: 'AI Processed',
    icon: Brain,
    iconColor: 'text-emerald-accent',
    iconBg: 'bg-emerald-accent/15',
    value: (s: { aiProcessed: number }) => s.aiProcessed,
    prefix: '',
    suffix: '',
    decimals: 0,
    extra: '(80%)',
    extraColor: 'text-emerald-accent',
  },
  {
    key: 'avgProcessingTime',
    label: 'Avg Processing Time',
    icon: Clock,
    iconColor: 'text-gold-accent',
    iconBg: 'bg-gold-accent/15',
    value: (s: { avgProcessingTime: number }) => s.avgProcessingTime,
    prefix: '',
    suffix: ' min',
    decimals: 0,
    ghost: 'was 8.3 days',
  },
  {
    key: 'fraudPrevented',
    label: 'Fraud Prevented',
    icon: ShieldAlert,
    iconColor: 'text-rose-accent',
    iconBg: 'bg-rose-accent/15',
    value: (s: { fraudPrevented: number }) => s.fraudPrevented,
    prefix: 'GH\u20B5 ',
    suffix: '',
    decimals: 0,
    valueColor: 'text-rose-accent',
  },
  {
    key: 'customerSatisfaction',
    label: 'Customer Satisfaction',
    icon: TrendingUp,
    iconColor: 'text-emerald-accent',
    iconBg: 'bg-emerald-accent/15',
    value: (s: { customerSatisfaction: number }) => s.customerSatisfaction,
    prefix: '',
    suffix: '%',
    decimals: 1,
    valueColor: 'text-emerald-accent',
    trend: '\u2191',
    trendColor: 'text-emerald-accent',
  },
] as const;

export default function StatsBar() {
  const storeStats = useDemoStore((s) => s.stats);

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5"
    >
      {stats.map((stat) => {
        const Icon = stat.icon;
        const numValue = stat.value(storeStats as any);

        return (
          <motion.div
            key={stat.key}
            variants={fadeIn}
            whileHover={{ scale: 1.03 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="group relative overflow-hidden rounded-xl border border-border-card bg-bg-card p-5 transition-colors hover:border-sky-accent/30"
          >
            {/* Top row: icon + label */}
            <div className="mb-3 flex items-center gap-2.5">
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.iconBg}`}>
                <Icon className={`h-4 w-4 ${stat.iconColor}`} />
              </div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                {stat.label}
              </span>
            </div>

            {/* Value */}
            <div className="flex items-baseline gap-2">
              <AnimatedCounter
                value={numValue}
                prefix={stat.prefix}
                suffix={stat.suffix}
                decimals={stat.decimals}
                className={`text-3xl font-bold tracking-tight ${
                  'valueColor' in stat && stat.valueColor ? stat.valueColor : 'text-text-primary'
                }`}
              />
              {'extra' in stat && stat.extra && (
                <span className={`text-sm font-semibold ${'extraColor' in stat ? stat.extraColor : 'text-text-secondary'}`}>
                  {stat.extra}
                </span>
              )}
              {'trend' in stat && stat.trend && (
                <span className={`text-xs font-semibold ${'trendColor' in stat ? stat.trendColor : 'text-text-secondary'}`}>
                  {stat.trend}
                </span>
              )}
            </div>

            {/* Ghost text */}
            {'ghost' in stat && stat.ghost && (
              <p className="mt-1 text-xs text-text-tertiary italic">
                {stat.ghost}
              </p>
            )}

            {/* Subtle corner glow on hover */}
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-sky-accent/5 opacity-0 blur-2xl transition-opacity group-hover:opacity-100" />
          </motion.div>
        );
      })}
    </motion.div>
  );
}
