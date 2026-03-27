'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

const monthlyData = [
  { month: 'Apr 25', savings: 182000 },
  { month: 'May 25', savings: 210000 },
  { month: 'Jun 25', savings: 238000 },
  { month: 'Jul 25', savings: 255000 },
  { month: 'Aug 25', savings: 274000 },
  { month: 'Sep 25', savings: 296000 },
  { month: 'Oct 25', savings: 310000 },
  { month: 'Nov 25', savings: 325000 },
  { month: 'Dec 25', savings: 338000 },
  { month: 'Jan 26', savings: 352000 },
  { month: 'Feb 26', savings: 365000 },
  { month: 'Mar 26', savings: 378000 },
];

// Add trend line values (linear regression approximation)
const trendStart = 185000;
const trendEnd = 375000;
const dataWithTrend = monthlyData.map((d, i) => ({
  ...d,
  trend: Math.round(trendStart + (trendEnd - trendStart) * (i / (monthlyData.length - 1))),
}));

const totalSavings = monthlyData.reduce((sum, d) => sum + d.savings, 0);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-card border border-border-card rounded-lg p-3 shadow-xl">
      <p className="text-text-secondary text-xs mb-2 font-medium">{label}</p>
      {payload.map((entry: any) => (
        <p key={entry.dataKey} className="text-xs" style={{ color: entry.color }}>
          {entry.name}:{' '}
          {entry.dataKey === 'trend'
            ? `GH\u20B5 ${(entry.value / 1000).toFixed(0)}K`
            : `GH\u20B5 ${(entry.value / 1000).toFixed(0)}K`}
        </p>
      ))}
    </div>
  );
};

export default function FraudSavingsChart() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <motion.div
      className="bg-bg-card border border-border-card rounded-xl p-6 h-full flex flex-col"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <div className="flex items-start justify-between mb-1">
        <div>
          <h3 className="text-text-primary text-lg font-semibold">
            Monthly Fraud Savings
          </h3>
          <p className="text-text-tertiary text-xs mt-0.5">
            AI model improvement over 12 months
          </p>
        </div>
        <motion.div
          className="text-right"
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6, type: 'spring', stiffness: 200, damping: 20 }}
        >
          <p className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
            Total Annual Savings
          </p>
          <p className="text-2xl font-bold text-gold-accent">
            GH&#8373; {(totalSavings / 1_000_000).toFixed(2)}M
          </p>
        </motion.div>
      </div>

      <div className="flex-1 min-h-[300px] mt-4">
        {!mounted ? (
          <div className="w-full h-full flex items-center justify-center text-text-tertiary text-sm">Loading chart...</div>
        ) : (
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={dataWithTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.5} />
            <XAxis
              dataKey="month"
              tick={{ fill: '#9CA3AF', fontSize: 11 }}
              axisLine={{ stroke: '#374151' }}
              tickLine={{ stroke: '#374151' }}
            />
            <YAxis
              tick={{ fill: '#9CA3AF', fontSize: 11 }}
              axisLine={{ stroke: '#374151' }}
              tickLine={{ stroke: '#374151' }}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              dataKey="savings"
              name="Fraud Savings"
              fill="#059669"
              radius={[4, 4, 0, 0]}
              animationDuration={1500}
            />
            <Line
              type="monotone"
              dataKey="trend"
              name="Trend"
              stroke="#D4A843"
              strokeWidth={2}
              strokeDasharray="6 3"
              dot={false}
              animationDuration={1500}
              animationBegin={800}
            />
          </ComposedChart>
        </ResponsiveContainer>
        )}
      </div>
    </motion.div>
  );
}
