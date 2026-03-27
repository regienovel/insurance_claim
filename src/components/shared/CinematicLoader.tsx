'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield } from 'lucide-react';

const STATUS_MESSAGES = [
  'Initializing document scanner...',
  'Loading damage assessment models...',
  'Calibrating fraud detection engine...',
  'Connecting to Ghana repair cost database...',
  'Ready.',
];

// Timings: each message shows for ~550ms, progress tracks along
const MSG_INTERVAL = 550;
const TOTAL_DURATION = STATUS_MESSAGES.length * MSG_INTERVAL; // ~2750ms
const HOLD_AFTER_READY = 350; // brief pause on "Ready."
const FADE_DURATION = 0.5;

// ── Circuit-board SVG pattern ───────────────────────────────────────────
function CircuitPattern() {
  // Procedurally generated circuit traces
  const traces = [
    'M 0,80 H 120 V 40 H 200',
    'M 500,20 H 380 V 100 H 300 V 60',
    'M 0,200 H 80 V 160 H 160 V 200 H 240',
    'M 500,180 H 420 V 140 H 340',
    'M 100,300 V 260 H 200 V 220',
    'M 400,280 H 460 V 240 H 500',
    'M 0,350 H 60 V 320 H 140',
    'M 500,350 H 440 V 310 H 360 V 340',
    'M 200,0 V 30 H 280 V 60',
    'M 320,0 V 50 H 400',
    'M 150,400 V 370 H 220 V 340',
    'M 350,400 V 360 H 280',
  ];

  const nodes = [
    [120, 80], [200, 40], [380, 20], [300, 60],
    [80, 200], [160, 160], [240, 200], [420, 140],
    [100, 260], [200, 220], [460, 240], [60, 320],
    [140, 320], [440, 310], [280, 60], [400, 50],
    [220, 370], [280, 360],
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Repeating SVG pattern tiles */}
      {[0, 500, 1000].map((offsetX) =>
        [0, 400].map((offsetY) => (
          <svg
            key={`${offsetX}-${offsetY}`}
            className="absolute"
            style={{ left: offsetX, top: offsetY }}
            width="500"
            height="400"
            viewBox="0 0 500 400"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Traces */}
            {traces.map((d, i) => (
              <motion.path
                key={i}
                d={d}
                fill="none"
                stroke="#059669"
                strokeWidth="0.8"
                opacity={0}
                animate={{ opacity: [0, 0.12, 0.06, 0.12, 0] }}
                transition={{
                  duration: 3 + (i % 4) * 0.5,
                  repeat: Infinity,
                  delay: (i * 0.3) % 2,
                  ease: 'easeInOut',
                }}
              />
            ))}
            {/* Nodes (junction dots) */}
            {nodes.map(([cx, cy], i) => (
              <motion.circle
                key={`n-${i}`}
                cx={cx}
                cy={cy}
                r="2"
                fill="#059669"
                opacity={0}
                animate={{ opacity: [0, 0.3, 0.1, 0.3, 0] }}
                transition={{
                  duration: 2.5 + (i % 3) * 0.4,
                  repeat: Infinity,
                  delay: (i * 0.25) % 2.5,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </svg>
        )),
      )}

      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(5,150,105,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(5,150,105,0.03) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
    </div>
  );
}

// ── Hexagon logo mark ───────────────────────────────────────────────────
function LogoMark() {
  return (
    <motion.div
      className="relative"
      initial={{ scale: 0.7, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
    >
      <div className="relative w-20 h-20 flex items-center justify-center">
        {/* Outer rotating ring */}
        <motion.svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 80 80"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        >
          <circle
            cx="40"
            cy="40"
            r="36"
            fill="none"
            stroke="#059669"
            strokeWidth="0.5"
            strokeDasharray="8 6"
            opacity="0.3"
          />
        </motion.svg>
        {/* Inner counter-rotating ring */}
        <motion.svg
          className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)]"
          viewBox="0 0 64 64"
          animate={{ rotate: -360 }}
          transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        >
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            stroke="#D4A843"
            strokeWidth="0.5"
            strokeDasharray="4 8"
            opacity="0.25"
          />
        </motion.svg>
        {/* Center shield icon */}
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Shield
            className="w-8 h-8 text-emerald-accent"
            strokeWidth={1.5}
            style={{ filter: 'drop-shadow(0 0 8px rgba(5,150,105,0.4))' }}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
export default function CinematicLoader({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [msgIndex, setMsgIndex] = useState(0);

  // Check if we've already shown the loader this session
  useEffect(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('loader-shown') === '1') {
      setLoading(false);
      setProgress(100);
      setMsgIndex(STATUS_MESSAGES.length - 1);
    }
  }, []);

  // Drive progress + messages
  useEffect(() => {
    if (!loading) return;

    const TICK = 30;
    let elapsed = 0;
    const timer = setInterval(() => {
      elapsed += TICK;
      const pct = Math.min((elapsed / TOTAL_DURATION) * 100, 100);
      setProgress(pct);

      // Update message
      const idx = Math.min(
        Math.floor(elapsed / MSG_INTERVAL),
        STATUS_MESSAGES.length - 1,
      );
      setMsgIndex(idx);

      if (pct >= 100) {
        clearInterval(timer);
        // Hold on "Ready." briefly then dismiss
        setTimeout(() => {
          setLoading(false);
          if (typeof window !== 'undefined') {
            sessionStorage.setItem('loader-shown', '1');
          }
        }, HOLD_AFTER_READY);
      }
    }, TICK);

    return () => clearInterval(timer);
  }, [loading]);

  const isReady = msgIndex === STATUS_MESSAGES.length - 1 && progress >= 100;

  return (
    <>
      <AnimatePresence>
        {loading && (
          <motion.div
            key="loader"
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-bg-primary"
            exit={{ opacity: 0 }}
            transition={{ duration: FADE_DURATION, ease: 'easeInOut' }}
          >
            {/* Circuit board background */}
            <CircuitPattern />

            {/* Radial glow center */}
            <div
              className="absolute pointer-events-none"
              style={{
                width: 600,
                height: 600,
                background: 'radial-gradient(circle, rgba(5,150,105,0.06) 0%, transparent 70%)',
              }}
            />

            {/* Content */}
            <div className="relative z-10 flex flex-col items-center gap-8 px-6">
              {/* Logo */}
              <LogoMark />

              {/* Title */}
              <motion.div
                className="text-center"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 25 }}
              >
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                  <span className="text-gold-accent">Claims Intelligence</span>{' '}
                  <span className="text-text-primary">Engine</span>
                </h1>
                <p className="mt-2 text-sm text-text-tertiary tracking-widest uppercase">
                  AI-Powered Insurance Processing
                </p>
              </motion.div>

              {/* Progress bar */}
              <motion.div
                className="w-72 sm:w-96"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <div className="relative h-1.5 rounded-full bg-border-card/50 overflow-hidden">
                  {/* Animated fill */}
                  <motion.div
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{
                      width: `${progress}%`,
                      background: 'linear-gradient(90deg, #059669, #34D399)',
                      boxShadow: '0 0 12px rgba(5,150,105,0.5)',
                    }}
                  />
                  {/* Shimmer overlay on the bar */}
                  {!isReady && (
                    <motion.div
                      className="absolute inset-y-0 w-20"
                      style={{
                        background:
                          'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)',
                      }}
                      animate={{ left: ['-20%', '120%'] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                    />
                  )}
                </div>

                {/* Percentage */}
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[11px] font-mono text-text-tertiary">
                    {Math.round(progress)}%
                  </span>
                  <span className="text-[11px] font-mono text-text-tertiary">
                    {isReady ? 'Complete' : 'Loading'}
                  </span>
                </div>
              </motion.div>

              {/* Status message */}
              <div className="h-6 flex items-center">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={msgIndex}
                    className={`text-sm font-medium ${
                      isReady ? 'text-emerald-accent' : 'text-text-secondary'
                    }`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                  >
                    {STATUS_MESSAGES[msgIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>

              {/* Module indicators — small dots showing subsystems */}
              <motion.div
                className="flex items-center gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                {['OCR', 'CV', 'NLP', 'Fraud', 'Market'].map((mod, i) => {
                  const active = progress >= ((i + 1) / 5) * 100;
                  return (
                    <div key={mod} className="flex items-center gap-1.5">
                      <motion.div
                        className={`w-1.5 h-1.5 rounded-full ${
                          active ? 'bg-emerald-accent' : 'bg-border-card'
                        }`}
                        animate={
                          active
                            ? { scale: [1, 1.4, 1], transition: { duration: 0.3 } }
                            : {}
                        }
                        style={active ? { boxShadow: '0 0 6px rgba(5,150,105,0.5)' } : {}}
                      />
                      <span
                        className={`text-[10px] font-mono uppercase tracking-wider ${
                          active ? 'text-emerald-accent' : 'text-text-tertiary/50'
                        }`}
                      >
                        {mod}
                      </span>
                    </div>
                  );
                })}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actual app content — always rendered, hidden behind loader */}
      <div
        style={{
          opacity: loading ? 0 : 1,
          transition: `opacity ${FADE_DURATION}s ease-in-out`,
          pointerEvents: loading ? 'none' : 'auto',
        }}
      >
        {children}
      </div>
    </>
  );
}
