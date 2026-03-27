'use client';

import { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

interface ConfidenceGaugeProps {
  score: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeConfig = {
  sm: { width: 80, strokeWidth: 6, fontSize: 16, labelSize: 10 },
  md: { width: 120, strokeWidth: 8, fontSize: 24, labelSize: 12 },
  lg: { width: 160, strokeWidth: 10, fontSize: 32, labelSize: 14 },
};

function getColor(score: number): string {
  if (score <= 30) return '#059669'; // emerald
  if (score <= 50) return '#F59E0B'; // amber
  if (score <= 70) return '#F97316'; // orange
  return '#E11D48'; // rose
}

export default function ConfidenceGauge({
  score,
  label,
  size = 'md',
}: ConfidenceGaugeProps) {
  const config = sizeConfig[size];
  const radius = (config.width - config.strokeWidth) / 2;
  const center = config.width / 2;

  // Semicircle arc: 180 degrees
  const circumference = Math.PI * radius;

  const springValue = useSpring(0, { damping: 30, stiffness: 80 });
  const strokeDashoffset = useTransform(
    springValue,
    [0, 100],
    [circumference, 0]
  );

  const [displayScore, setDisplayScore] = useState(0);
  const color = getColor(score);

  useEffect(() => {
    springValue.set(score);

    // Animate the displayed number
    const duration = 1500;
    const startTime = Date.now();
    const startVal = 0;

    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(startVal + (score - startVal) * eased));
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  }, [score, springValue]);

  // SVG arc path for semicircle (bottom half open)
  // We rotate the whole SVG so the arc starts from left, goes over top to right
  const startX = center - radius;
  const startY = center;
  const endX = center + radius;
  const endY = center;

  const arcPath = `M ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY}`;

  return (
    <motion.div
      className="flex flex-col items-center"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <svg
        width={config.width}
        height={config.width / 2 + config.strokeWidth}
        viewBox={`0 0 ${config.width} ${center + config.strokeWidth / 2}`}
      >
        {/* Background arc */}
        <path
          d={arcPath}
          fill="none"
          stroke="#374151"
          strokeWidth={config.strokeWidth}
          strokeLinecap="round"
        />
        {/* Animated foreground arc */}
        <motion.path
          d={arcPath}
          fill="none"
          stroke={color}
          strokeWidth={config.strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          style={{ strokeDashoffset }}
        />
        {/* Score text in center */}
        <text
          x={center}
          y={center - 4}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#F9FAFB"
          fontSize={config.fontSize}
          fontWeight={700}
          fontFamily="Inter, system-ui, sans-serif"
        >
          {displayScore}
        </text>
      </svg>
      {label && (
        <span
          className="mt-1 font-medium uppercase tracking-wider text-text-secondary"
          style={{ fontSize: config.labelSize }}
        >
          {label}
        </span>
      )}
    </motion.div>
  );
}
