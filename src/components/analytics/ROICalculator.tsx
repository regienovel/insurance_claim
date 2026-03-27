'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calculator, Clock, Users, TrendingUp, CalendarCheck } from 'lucide-react';
import AnimatedCounter from '@/components/shared/AnimatedCounter';

interface SliderConfig {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  formatValue: (v: number) => string;
  icon: React.ReactNode;
}

function CustomSlider({
  config,
  onChange,
}: {
  config: SliderConfig;
  onChange: (v: number) => void;
}) {
  const percent = ((config.value - config.min) / (config.max - config.min)) * 100;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sky-accent">{config.icon}</span>
          <span className="text-text-primary text-sm font-medium">{config.label}</span>
        </div>
        <span className="text-gold-accent text-sm font-bold tabular-nums">
          {config.formatValue(config.value)}
        </span>
      </div>
      <div className="relative">
        <input
          type="range"
          min={config.min}
          max={config.max}
          step={config.step}
          value={config.value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-2 rounded-full appearance-none cursor-pointer focus:outline-none
            [&::-webkit-slider-runnable-track]:rounded-full
            [&::-webkit-slider-runnable-track]:h-2
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-5
            [&::-webkit-slider-thumb]:h-5
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-emerald-accent
            [&::-webkit-slider-thumb]:border-2
            [&::-webkit-slider-thumb]:border-white
            [&::-webkit-slider-thumb]:shadow-lg
            [&::-webkit-slider-thumb]:-mt-1.5
            [&::-webkit-slider-thumb]:cursor-pointer
            [&::-moz-range-track]:rounded-full
            [&::-moz-range-track]:h-2
            [&::-moz-range-track]:bg-bg-secondary
            [&::-moz-range-thumb]:w-5
            [&::-moz-range-thumb]:h-5
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:bg-emerald-accent
            [&::-moz-range-thumb]:border-2
            [&::-moz-range-thumb]:border-white
            [&::-moz-range-thumb]:cursor-pointer
          "
          style={{
            background: `linear-gradient(to right, #059669 0%, #059669 ${percent}%, #1F2937 ${percent}%, #1F2937 100%)`,
          }}
        />
      </div>
      <div className="flex justify-between text-[11px] text-text-tertiary">
        <span>{config.formatValue(config.min)}</span>
        <span>{config.formatValue(config.max)}</span>
      </div>
    </div>
  );
}

export default function ROICalculator() {
  const [claimsPerMonth, setClaimsPerMonth] = useState(1500);
  const [avgClaimValue, setAvgClaimValue] = useState(8000);
  const [fraudRate, setFraudRate] = useState(15);
  const [numAdjusters, setNumAdjusters] = useState(25);

  const results = useMemo(() => {
    // Annual savings from fraud detection: 77% improvement in detection
    const annualFraudSavings = Math.round(
      claimsPerMonth * 12 * avgClaimValue * (fraudRate / 100) * 0.77
    );

    // Staff time saved: 6 hours/day per adjuster * 220 working days
    const staffHoursSaved = numAdjusters * 220 * 6;

    // Implementation cost assumption
    const implementationCost = 500000;

    // ROI
    const roiPercent = Math.round((annualFraudSavings / implementationCost) * 100);

    // Payback period in months
    const paybackMonths = Math.max(1, Math.round((implementationCost / annualFraudSavings) * 12));

    return {
      annualFraudSavings,
      staffHoursSaved,
      roiPercent,
      paybackMonths,
    };
  }, [claimsPerMonth, avgClaimValue, fraudRate, numAdjusters]);

  const sliders: (SliderConfig & { setter: (v: number) => void })[] = [
    {
      label: 'Claims per month',
      min: 100,
      max: 10000,
      step: 100,
      value: claimsPerMonth,
      formatValue: (v) => v.toLocaleString(),
      icon: <Calculator className="w-4 h-4" />,
      setter: setClaimsPerMonth,
    },
    {
      label: 'Average claim value',
      min: 1000,
      max: 50000,
      step: 500,
      value: avgClaimValue,
      formatValue: (v) => `GH\u20B5 ${v.toLocaleString()}`,
      icon: <TrendingUp className="w-4 h-4" />,
      setter: setAvgClaimValue,
    },
    {
      label: 'Current fraud rate',
      min: 5,
      max: 25,
      step: 1,
      value: fraudRate,
      formatValue: (v) => `${v}%`,
      icon: <Users className="w-4 h-4" />,
      setter: setFraudRate,
    },
    {
      label: 'Number of adjusters',
      min: 5,
      max: 100,
      step: 1,
      value: numAdjusters,
      formatValue: (v) => `${v}`,
      icon: <Users className="w-4 h-4" />,
      setter: setNumAdjusters,
    },
  ];

  return (
    <motion.div
      className="bg-bg-card border border-gold-accent/30 rounded-xl p-6 md:p-8"
      style={{
        boxShadow: '0 0 40px rgba(212, 168, 67, 0.08), 0 0 80px rgba(212, 168, 67, 0.04)',
      }}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Left: Sliders */}
        <div className="space-y-7">
          <div>
            <h3 className="text-text-primary text-lg font-semibold mb-1">
              ROI Calculator
            </h3>
            <p className="text-text-tertiary text-xs">
              Adjust the sliders to estimate your organization&apos;s potential savings
            </p>
          </div>

          {sliders.map((slider) => (
            <CustomSlider
              key={slider.label}
              config={slider}
              onChange={slider.setter}
            />
          ))}
        </div>

        {/* Right: Results */}
        <div className="flex flex-col items-center justify-center">
          {/* Big number */}
          <motion.div
            className="text-center mb-8"
            layout
          >
            <p className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary mb-2">
              Your Estimated Annual Savings
            </p>
            <div className="text-gold-accent text-4xl md:text-5xl lg:text-6xl font-bold tabular-nums">
              <AnimatedCounter
                value={results.annualFraudSavings}
                prefix="GH&#8373; "
                duration={1.2}
                className="text-gold-accent"
              />
            </div>
          </motion.div>

          {/* Result cards */}
          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            <div className="bg-bg-secondary rounded-lg p-4 text-center">
              <Clock className="w-5 h-5 text-sky-accent mx-auto mb-2" />
              <p className="text-text-primary text-lg font-bold tabular-nums">
                {results.staffHoursSaved.toLocaleString()}
              </p>
              <p className="text-text-tertiary text-[11px] font-medium uppercase tracking-wider mt-1">
                Staff Hours Saved / Year
              </p>
            </div>

            <div className="bg-bg-secondary rounded-lg p-4 text-center">
              <TrendingUp className="w-5 h-5 text-emerald-accent mx-auto mb-2" />
              <p className="text-text-primary text-lg font-bold tabular-nums">
                62% &rarr; 94%
              </p>
              <p className="text-text-tertiary text-[11px] font-medium uppercase tracking-wider mt-1">
                CSAT Improvement
              </p>
            </div>

            <div className="bg-bg-secondary rounded-lg p-4 text-center">
              <TrendingUp className="w-5 h-5 text-gold-accent mx-auto mb-2" />
              <p className="text-text-primary text-lg font-bold tabular-nums">
                {results.roiPercent.toLocaleString()}%
              </p>
              <p className="text-text-tertiary text-[11px] font-medium uppercase tracking-wider mt-1">
                ROI
              </p>
            </div>

            <div className="bg-bg-secondary rounded-lg p-4 text-center">
              <CalendarCheck className="w-5 h-5 text-teal-accent mx-auto mb-2" />
              <p className="text-text-primary text-lg font-bold tabular-nums">
                {results.paybackMonths} {results.paybackMonths === 1 ? 'month' : 'months'}
              </p>
              <p className="text-text-tertiary text-[11px] font-medium uppercase tracking-wider mt-1">
                Payback Period
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
