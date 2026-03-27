'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface DiagramDamageZone {
  id: string;
  component: string;
  severity: 'minor' | 'moderate' | 'severe';
  position: { x: number; y: number; width: number; height: number };
  label: string;
  confidence?: number;
}

interface VehicleDiagramProps {
  damageZones?: DiagramDamageZone[];
  /** Delay before first zone appears (ms) */
  revealDelay?: number;
  /** Stagger between zones (ms) */
  stagger?: number;
}

const SEVERITY = {
  minor: { fill: 'rgba(5,150,105,0.22)', stroke: '#059669', glow: 'rgba(5,150,105,0.35)', tag: '#059669' },
  moderate: { fill: 'rgba(245,158,11,0.22)', stroke: '#F59E0B', glow: 'rgba(245,158,11,0.35)', tag: '#F59E0B' },
  severe: { fill: 'rgba(225,29,72,0.22)', stroke: '#E11D48', glow: 'rgba(225,29,72,0.35)', tag: '#E11D48' },
} as const;

export default function VehicleDiagram({
  damageZones = [],
  revealDelay = 0,
  stagger = 500,
}: VehicleDiagramProps) {
  // Progressive reveal — zones appear one at a time
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (damageZones.length === 0) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    damageZones.forEach((_, i) => {
      timers.push(setTimeout(() => setVisibleCount(i + 1), revealDelay + i * stagger));
    });
    return () => timers.forEach(clearTimeout);
  }, [damageZones, revealDelay, stagger]);

  // Reset when zones change identity
  useEffect(() => setVisibleCount(0), [damageZones.length]);

  return (
    <div className="relative w-full select-none">
      <svg viewBox="0 0 500 200" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        <defs>
          {/* Body gradient */}
          <linearGradient id="vd-body" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3B4252" />
            <stop offset="100%" stopColor="#2E3440" />
          </linearGradient>
          {/* Glass gradient */}
          <linearGradient id="vd-glass" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1A3A5C" />
            <stop offset="100%" stopColor="#0F2640" />
          </linearGradient>
          {/* Wheel gradient */}
          <radialGradient id="vd-wheel">
            <stop offset="0%" stopColor="#4B5563" />
            <stop offset="50%" stopColor="#1F2937" />
            <stop offset="100%" stopColor="#111827" />
          </radialGradient>
          {/* Scan sweep */}
          <linearGradient id="vd-scan" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="40%" stopColor="rgba(14,165,233,0.07)" />
            <stop offset="60%" stopColor="rgba(14,165,233,0.07)" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
          {/* Glow filters per severity */}
          {Object.entries(SEVERITY).map(([sev, c]) => (
            <filter key={sev} id={`glow-${sev}`} x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor={c.glow} floodOpacity="1" />
            </filter>
          ))}
        </defs>

        {/* ─── Background grid lines for "analysis" feel ─── */}
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={`gv-${i}`} x1={i * 50} y1={0} x2={i * 50} y2={200} stroke="#374151" strokeWidth="0.3" opacity="0.3" />
        ))}
        {Array.from({ length: 5 }).map((_, i) => (
          <line key={`gh-${i}`} x1={0} y1={i * 50} x2={500} y2={i * 50} stroke="#374151" strokeWidth="0.3" opacity="0.3" />
        ))}

        {/* ─── Car body — clean side-view sedan, facing left (front=left, rear=right) ─── */}
        {/* Lower body */}
        <path
          d="
            M 55,135
            L 55,108
            Q 55,100 63,100
            L 135,100
            L 165,62
            Q 170,56 180,55
            L 320,55
            Q 332,55 338,62
            L 375,100
            L 440,100
            Q 448,100 448,108
            L 448,135
          "
          fill="url(#vd-body)"
          stroke="#4B5563"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Undercarriage line closing the bottom around wheel wells */}
        <path
          d="
            M 55,135
            Q 55,142 62,142 L 95,142
            Q 100,142 102,138 Q 108,122 128,122 Q 148,122 154,138 Q 156,142 161,142
            L 340,142
            Q 345,142 347,138 Q 353,122 373,122 Q 393,122 399,138 Q 401,142 406,142
            L 440,142 Q 448,142 448,135
          "
          fill="url(#vd-body)"
          stroke="#4B5563"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Roof / cabin */}
        <path
          d="
            M 170,58
            L 190,34
            Q 195,28 205,28
            L 315,28
            Q 325,28 330,34
            L 355,58
          "
          fill="url(#vd-body)"
          stroke="#4B5563"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Rear window */}
        <path
          d="M 175,56 L 193,35 Q 196,31 203,31 L 248,31 L 248,56 Z"
          fill="url(#vd-glass)"
          stroke="#4B5563"
          strokeWidth="0.8"
          opacity="0.9"
        />
        {/* Front window */}
        <path
          d="M 262,31 L 318,31 Q 324,31 328,35 L 348,56 L 262,56 Z"
          fill="url(#vd-glass)"
          stroke="#4B5563"
          strokeWidth="0.8"
          opacity="0.9"
        />
        {/* B-pillar */}
        <rect x="249" y="31" width="12" height="25" fill="#2E3440" stroke="#4B5563" strokeWidth="0.6" rx="1" />

        {/* Door line */}
        <line x1="248" y1="56" x2="248" y2="130" stroke="#4B5563" strokeWidth="0.6" opacity="0.5" />
        {/* Door handle */}
        <rect x="275" y="90" width="16" height="3.5" rx="1.5" fill="#4B5563" opacity="0.7" />

        {/* Side mirror */}
        <path d="M 355,65 Q 362,60 365,65 Q 362,70 355,68 Z" fill="#3B4252" stroke="#4B5563" strokeWidth="0.8" />

        {/* Headlights (front = left in this orientation) */}
        <path d="M 440,102 L 450,104 L 450,118 L 440,120 Z" fill="#FCD34D" opacity="0.5" />
        <path d="M 440,102 L 450,104 L 450,118 L 440,120 Z" fill="none" stroke="#F59E0B" strokeWidth="0.5" opacity="0.6" />

        {/* Tail lights (rear = right → actually left of SVG since front=right) */}
        {/* Correction: car faces left, so front is RIGHT side of SVG, rear is LEFT */}
        {/* Actually let me keep the convention: the car path has front on the right (headlights at x~440-450) and rear on the left (x~55) */}
        <path d="M 60,102 L 53,104 L 53,120 L 60,122 Z" fill="#E11D48" opacity="0.45" />
        <path d="M 60,102 L 53,104 L 53,120 L 60,122 Z" fill="none" stroke="#E11D48" strokeWidth="0.5" opacity="0.6" />

        {/* Rear wheels (left side of SVG = rear of car) */}
        <circle cx="128" cy="135" r="23" fill="#111827" stroke="#374151" strokeWidth="1.2" />
        <circle cx="128" cy="135" r="16" fill="url(#vd-wheel)" stroke="#374151" strokeWidth="0.8" />
        <circle cx="128" cy="135" r="4" fill="#6B7280" />
        {/* Wheel spokes */}
        {[0, 72, 144, 216, 288].map((angle) => (
          <line
            key={`ws-r-${angle}`}
            x1={128}
            y1={135}
            x2={128 + 13 * Math.cos((angle * Math.PI) / 180)}
            y2={135 + 13 * Math.sin((angle * Math.PI) / 180)}
            stroke="#4B5563"
            strokeWidth="1.2"
          />
        ))}

        {/* Front wheels (right side) */}
        <circle cx="373" cy="135" r="23" fill="#111827" stroke="#374151" strokeWidth="1.2" />
        <circle cx="373" cy="135" r="16" fill="url(#vd-wheel)" stroke="#374151" strokeWidth="0.8" />
        <circle cx="373" cy="135" r="4" fill="#6B7280" />
        {[0, 72, 144, 216, 288].map((angle) => (
          <line
            key={`ws-f-${angle}`}
            x1={373}
            y1={135}
            x2={373 + 13 * Math.cos((angle * Math.PI) / 180)}
            y2={135 + 13 * Math.sin((angle * Math.PI) / 180)}
            stroke="#4B5563"
            strokeWidth="1.2"
          />
        ))}

        {/* Fuel cap */}
        <circle cx="180" cy="95" r="3" fill="none" stroke="#4B5563" strokeWidth="0.6" />

        {/* ─── Damage zones with animated overlays + leader lines + labels ─── */}
        <AnimatePresence>
          {damageZones.slice(0, visibleCount).map((zone, index) => {
            const c = SEVERITY[zone.severity];
            const zx = (zone.position.x / 100) * 500;
            const zy = (zone.position.y / 100) * 200;
            const zw = (zone.position.width / 100) * 500;
            const zh = (zone.position.height / 100) * 200;
            const cx = zx + zw / 2;
            const cy = zy + zh / 2;

            // Decide label position: if zone center is in left half → label extends further left, else right
            const labelOnRight = cx < 250;
            const labelX = labelOnRight ? zx + zw + 6 : zx - 6;
            const labelAnchor = labelOnRight ? 'start' : 'end';
            // Leader line endpoints
            const lineStartX = labelOnRight ? zx + zw : zx;
            const lineEndX = labelOnRight ? zx + zw + 4 : zx - 4;
            const lineY = cy;

            return (
              <g key={zone.id}>
                {/* Pulsing glow underneath */}
                <motion.rect
                  x={zx - 2}
                  y={zy - 2}
                  width={zw + 4}
                  height={zh + 4}
                  rx={4}
                  fill="none"
                  stroke={c.stroke}
                  strokeWidth="1"
                  opacity={0}
                  filter={`url(#glow-${zone.severity})`}
                  animate={{ opacity: [0, 0.6, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: index * 0.3 }}
                />

                {/* Overlay rectangle — fades in */}
                <motion.rect
                  x={zx}
                  y={zy}
                  width={zw}
                  height={zh}
                  rx={3}
                  fill={c.fill}
                  stroke={c.stroke}
                  strokeWidth="1.5"
                  strokeDasharray="5 3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />

                {/* Cross-hair lines inside the zone */}
                <motion.line
                  x1={cx - zw * 0.35} y1={cy} x2={cx + zw * 0.35} y2={cy}
                  stroke={c.stroke} strokeWidth="0.6" strokeDasharray="2 2"
                  initial={{ opacity: 0 }} animate={{ opacity: 0.5 }}
                  transition={{ duration: 0.3, delay: 0.2 }}
                />
                <motion.line
                  x1={cx} y1={cy - zh * 0.35} x2={cx} y2={cy + zh * 0.35}
                  stroke={c.stroke} strokeWidth="0.6" strokeDasharray="2 2"
                  initial={{ opacity: 0 }} animate={{ opacity: 0.5 }}
                  transition={{ duration: 0.3, delay: 0.2 }}
                />

                {/* Corner brackets */}
                {[
                  { px: zx, py: zy, dx: 7, dy: 0, dx2: 0, dy2: 7 },
                  { px: zx + zw, py: zy, dx: -7, dy: 0, dx2: 0, dy2: 7 },
                  { px: zx, py: zy + zh, dx: 7, dy: 0, dx2: 0, dy2: -7 },
                  { px: zx + zw, py: zy + zh, dx: -7, dy: 0, dx2: 0, dy2: -7 },
                ].map((b, bi) => (
                  <motion.g
                    key={bi}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2, delay: 0.3 + bi * 0.05 }}
                  >
                    <line x1={b.px} y1={b.py} x2={b.px + b.dx} y2={b.py + b.dy} stroke={c.stroke} strokeWidth="1.8" />
                    <line x1={b.px} y1={b.py} x2={b.px + b.dx2} y2={b.py + b.dy2} stroke={c.stroke} strokeWidth="1.8" />
                  </motion.g>
                ))}

                {/* Leader line — thin line connecting zone edge to label */}
                <motion.line
                  x1={lineStartX}
                  y1={lineY}
                  x2={lineEndX}
                  y2={lineY}
                  stroke={c.stroke}
                  strokeWidth="1"
                  initial={{ opacity: 0, pathLength: 0 }}
                  animate={{ opacity: 0.7, pathLength: 1 }}
                  transition={{ duration: 0.3, delay: 0.4 }}
                />
                {/* Leader dot at the zone edge */}
                <motion.circle
                  cx={lineStartX}
                  cy={lineY}
                  r={2}
                  fill={c.stroke}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20, delay: 0.35 }}
                />

                {/* Label — slides in from the side */}
                <motion.g
                  initial={{ opacity: 0, x: labelOnRight ? -8 : 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25, delay: 0.45 }}
                >
                  {/* Label background pill */}
                  <rect
                    x={labelOnRight ? labelX : labelX - (zone.label.length * 5 + 14)}
                    y={lineY - 8}
                    width={zone.label.length * 5 + 14}
                    height={16}
                    rx={3}
                    fill={c.tag}
                    opacity={0.9}
                  />
                  <text
                    x={labelOnRight ? labelX + 7 : labelX - 7}
                    y={lineY + 3.5}
                    textAnchor={labelAnchor}
                    fill="#F9FAFB"
                    fontSize="8"
                    fontWeight={600}
                    fontFamily="Inter, system-ui, sans-serif"
                  >
                    {zone.label}
                  </text>
                </motion.g>

                {/* Confidence badge near label */}
                {zone.confidence && (
                  <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3, delay: 0.65 }}
                  >
                    <text
                      x={labelOnRight ? labelX + 7 : labelX - 7}
                      y={lineY + 14}
                      textAnchor={labelAnchor}
                      fill={c.stroke}
                      fontSize="7"
                      fontWeight={500}
                      fontFamily="Inter, system-ui, sans-serif"
                      opacity={0.8}
                    >
                      {zone.confidence.toFixed(1)}% conf.
                    </text>
                  </motion.g>
                )}
              </g>
            );
          })}
        </AnimatePresence>

        {/* Scan sweep overlay — subtle animated highlight */}
        <motion.rect
          x={0}
          y={0}
          width={500}
          height={200}
          fill="url(#vd-scan)"
          opacity={0}
          animate={{ opacity: [0, 0.5, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    </div>
  );
}
