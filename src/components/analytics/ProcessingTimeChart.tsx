'use client';

import { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

function gaussianBell(x: number, mean: number, stdDev: number): number {
  const exponent = -0.5 * Math.pow((x - mean) / stdDev, 2);
  return Math.exp(exponent);
}

function generateDistributionData() {
  const data: { label: string; hours: number; before: number; after: number }[] = [];

  // X-axis: 0 to 360 hours (0 to 15 days)
  const steps = [
    { hours: 0, label: '0h' },
    { hours: 0.25, label: '15m' },
    { hours: 0.5, label: '30m' },
    { hours: 1, label: '1h' },
    { hours: 2, label: '2h' },
    { hours: 4, label: '4h' },
    { hours: 8, label: '8h' },
    { hours: 12, label: '12h' },
    { hours: 24, label: '1d' },
    { hours: 48, label: '2d' },
    { hours: 72, label: '3d' },
    { hours: 96, label: '4d' },
    { hours: 120, label: '5d' },
    { hours: 144, label: '6d' },
    { hours: 168, label: '7d' },
    { hours: 192, label: '8d' },
    { hours: 216, label: '9d' },
    { hours: 240, label: '10d' },
    { hours: 264, label: '11d' },
    { hours: 288, label: '12d' },
    { hours: 312, label: '13d' },
    { hours: 336, label: '14d' },
    { hours: 360, label: '15d' },
  ];

  const beforeMean = 200; // ~8.3 days in hours
  const beforeStdDev = 60;
  const afterMean = 0.7; // ~42 minutes in hours
  const afterStdDev = 0.8;

  for (const step of steps) {
    const beforeVal = gaussianBell(step.hours, beforeMean, beforeStdDev) * 100;
    // Sharp exponential decay for AI distribution
    const afterVal = step.hours <= 8 ? Math.exp(-step.hours / afterStdDev) * 95 : 0;

    data.push({
      label: step.label,
      hours: step.hours,
      before: Math.round(beforeVal * 10) / 10,
      after: Math.round(afterVal * 10) / 10,
    });
  }

  return data;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-card border border-border-card rounded-lg p-3 shadow-xl">
      <p className="text-text-secondary text-xs mb-2 font-medium">{label}</p>
      {payload.map((entry: any) => (
        <p key={entry.dataKey} className="text-xs" style={{ color: entry.color }}>
          {entry.name}: {entry.value}% of claims
        </p>
      ))}
    </div>
  );
};

export default function ProcessingTimeChart() {
  const data = useMemo(() => generateDistributionData(), []);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <motion.div
      className="bg-bg-card border border-border-card rounded-xl p-6 h-full flex flex-col"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="text-text-primary text-lg font-semibold mb-1">
        Claims Processing Time Distribution
      </h3>
      <p className="text-text-tertiary text-xs mb-5">
        Comparison of claims processing time before and after AI implementation
      </p>

      <div className="flex-1 min-h-[300px]">
        {!mounted ? (
          <div className="w-full h-full flex items-center justify-center text-text-tertiary text-sm">Loading chart...</div>
        ) : (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.5} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#9CA3AF', fontSize: 11 }}
              axisLine={{ stroke: '#374151' }}
              tickLine={{ stroke: '#374151' }}
            />
            <YAxis
              tick={{ fill: '#9CA3AF', fontSize: 11 }}
              axisLine={{ stroke: '#374151' }}
              tickLine={{ stroke: '#374151' }}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 12, color: '#9CA3AF' }}
              iconType="circle"
            />
            <Area
              type="monotone"
              dataKey="before"
              name="Before (Manual)"
              stroke="#E11D48"
              fill="#E11D48"
              fillOpacity={0.2}
              strokeWidth={2}
              dot={false}
              animationDuration={1500}
            />
            <Area
              type="monotone"
              dataKey="after"
              name="After (AI)"
              stroke="#059669"
              fill="#059669"
              fillOpacity={0.25}
              strokeWidth={2}
              dot={false}
              animationDuration={1500}
              animationBegin={500}
            />
          </AreaChart>
        </ResponsiveContainer>
        )}
      </div>
    </motion.div>
  );
}
