'use client';

import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  X,
  GripHorizontal,
  RotateCcw,
  Play,
  Pause,
  Plus,
  Zap,
  Turtle,
  Gauge,
  Keyboard,
} from 'lucide-react';
import { useDemoStore } from '@/lib/store/demoStore';
import { generateClaim } from '@/lib/engine/claimGenerator';

const scenarios = [
  { id: 'clean' as const, label: 'Clean Claim', color: 'bg-emerald-accent' },
  { id: 'inflated' as const, label: 'Inflated Claim', color: 'bg-amber-accent' },
  { id: 'staged' as const, label: 'Staged Accident', color: 'bg-rose-accent' },
  { id: 'serial' as const, label: 'Serial Claimant', color: 'bg-rose-accent' },
  { id: 'total-loss' as const, label: 'Total Loss', color: 'bg-rose-500' },
];

const speeds = [
  { id: 'slow' as const, label: 'Slow', icon: Turtle },
  { id: 'normal' as const, label: 'Normal', icon: Gauge },
  { id: 'fast' as const, label: 'Fast', icon: Zap },
];

export default function DemoControls() {
  const {
    showControls,
    toggleControls,
    scenario,
    setScenario,
    processingSpeed,
    setProcessingSpeed,
    autoAdvance,
    toggleAutoAdvance,
    resetProcessor,
    addClaim,
  } = useDemoStore();

  const handleInjectClaim = useCallback(() => {
    const claim = generateClaim();
    addClaim(claim);
  }, [addClaim]);

  // Keyboard shortcut: Ctrl+Shift+D to toggle panel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        toggleControls();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleControls]);

  return (
    <AnimatePresence>
      {showControls && (
        <motion.div
          key="demo-controls"
          drag
          dragMomentum={false}
          dragElastic={0.1}
          initial={{ opacity: 0, y: 80, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 80, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed bottom-6 right-6 z-[100] w-[320px] rounded-xl border border-border-card bg-bg-secondary/95 shadow-2xl backdrop-blur-xl"
        >
          {/* ── Drag Handle ──────────────────────────────── */}
          <div className="flex cursor-grab items-center justify-center py-1.5 active:cursor-grabbing">
            <GripHorizontal className="h-4 w-4 text-text-tertiary" />
          </div>

          {/* ── Header ───────────────────────────────────── */}
          <div className="flex items-center justify-between border-b border-border-card px-4 pb-3">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-gold-accent" />
              <span className="text-sm font-semibold text-text-primary">
                Demo Controls
              </span>
            </div>
            <button
              onClick={toggleControls}
              className="rounded-md p-1 text-text-tertiary transition-colors hover:bg-bg-card hover:text-text-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4 p-4">
            {/* ── Scenario Selector ──────────────────────── */}
            <div>
              <h4 className="mb-2 text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Scenario
              </h4>
              <div className="space-y-1">
                {scenarios.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setScenario(s.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      scenario === s.id
                        ? 'bg-bg-card text-text-primary'
                        : 'text-text-secondary hover:bg-bg-card/60 hover:text-text-primary'
                    }`}
                  >
                    <span
                      className={`inline-block h-2.5 w-2.5 rounded-full ${s.color} ${
                        scenario === s.id ? 'ring-2 ring-white/20' : ''
                      }`}
                    />
                    <span>{s.label}</span>
                    {scenario === s.id && (
                      <motion.span
                        layoutId="scenario-check"
                        className="ml-auto text-xs text-emerald-accent"
                      >
                        ●
                      </motion.span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Processing Speed ───────────────────────── */}
            <div>
              <h4 className="mb-2 text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Processing Speed
              </h4>
              <div className="flex gap-1.5">
                {speeds.map((s) => {
                  const Icon = s.icon;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setProcessingSpeed(s.id)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition-colors ${
                        processingSpeed === s.id
                          ? 'bg-sky-accent/20 text-sky-accent ring-1 ring-sky-accent/30'
                          : 'bg-bg-card text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── Action Controls ────────────────────────── */}
            <div>
              <h4 className="mb-2 text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Controls
              </h4>
              <div className="flex gap-1.5">
                {/* Reset */}
                <button
                  onClick={resetProcessor}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-bg-card px-2 py-2.5 text-xs font-medium text-text-secondary transition-colors hover:bg-rose-accent/20 hover:text-rose-accent"
                  title="Reset to Stage 1"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>

                {/* Auto-advance toggle */}
                <button
                  onClick={toggleAutoAdvance}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-medium transition-colors ${
                    autoAdvance
                      ? 'bg-emerald-accent/20 text-emerald-accent ring-1 ring-emerald-accent/30'
                      : 'bg-bg-card text-text-secondary hover:text-text-primary'
                  }`}
                  title={autoAdvance ? 'Pause auto-advance' : 'Start auto-advance'}
                >
                  {autoAdvance ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  {autoAdvance ? 'Pause' : 'Auto'}
                </button>

                {/* Inject Claim */}
                <button
                  onClick={handleInjectClaim}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-bg-card px-2 py-2.5 text-xs font-medium text-text-secondary transition-colors hover:bg-gold-accent/20 hover:text-gold-accent"
                  title="Inject a new random claim"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Inject
                </button>
              </div>
            </div>

            {/* ── Keyboard Shortcuts ─────────────────────── */}
            <div className="border-t border-border-card pt-3">
              <div className="flex items-center gap-1.5 mb-2">
                <Keyboard className="h-3 w-3 text-text-tertiary" />
                <h4 className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                  Shortcuts
                </h4>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {[
                  { keys: 'Space / N', action: 'Next stage' },
                  { keys: 'R', action: 'Reset' },
                  { keys: 'S', action: 'Speed toggle' },
                  { keys: '1-4', action: 'Navigate pages' },
                ].map((shortcut) => (
                  <div key={shortcut.keys} className="flex items-center gap-1.5">
                    <kbd className="rounded bg-bg-card px-1.5 py-0.5 text-[10px] font-medium text-text-tertiary">
                      {shortcut.keys}
                    </kbd>
                    <span className="text-[10px] text-text-tertiary">
                      {shortcut.action}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
