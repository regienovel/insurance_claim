'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Check, FileText, User, Car, MapPin, DollarSign, Users, Zap, Clock } from 'lucide-react';
import { type Claim } from '@/lib/engine/claimGenerator';
import { extractDocument, getExtractionMetrics, type ExtractedField } from '@/lib/engine/documentExtractor';
import { formatCurrency } from '@/lib/utils/formatters';

interface DocumentScanProps {
  claim: Claim;
  onComplete: () => void;
}

// ── Scan-line y% thresholds at which each document section gets scanned ──
const SECTION_THRESHOLDS = [
  { id: 'personal', label: 'Policyholder Information', y: 12, categories: ['personal'] },
  { id: 'policy', label: 'Policy Details', y: 26, categories: ['policy'] },
  { id: 'vehicle', label: 'Vehicle Details', y: 42, categories: ['vehicle'] },
  { id: 'incident', label: 'Incident Details', y: 62, categories: ['incident'] },
  { id: 'financial', label: 'Claim Amount', y: 78, categories: ['financial'] },
  { id: 'third-party', label: 'Third Party', y: 90, categories: ['third-party'] },
] as const;

// ── Particle component — small glowing dots along the scan-line ─────────
function ScanParticle({ delay, offsetX }: { delay: number; offsetX: number }) {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        width: 3 + Math.random() * 4,
        height: 3 + Math.random() * 4,
        left: `${offsetX}%`,
        background: 'radial-gradient(circle, #0EA5E9 0%, transparent 70%)',
        boxShadow: '0 0 6px 2px rgba(14,165,233,0.6)',
      }}
      initial={{ opacity: 0, y: 0, scale: 0 }}
      animate={{
        opacity: [0, 1, 1, 0],
        y: [0, -12 - Math.random() * 20, -28 - Math.random() * 18, -40],
        x: [0, (Math.random() - 0.5) * 30],
        scale: [0, 1.2, 0.8, 0],
      }}
      transition={{
        duration: 1.0 + Math.random() * 0.6,
        delay,
        ease: 'easeOut',
      }}
    />
  );
}

// ── Confidence badge ────────────────────────────────────────────────────
function ConfidenceBadge({ confidence, show }: { confidence: number; show: boolean }) {
  const color =
    confidence >= 97
      ? 'text-emerald-accent bg-emerald-accent/15'
      : confidence >= 94
        ? 'text-emerald-accent bg-emerald-accent/10'
        : 'text-amber-accent bg-amber-accent/10';

  return (
    <AnimatePresence>
      {show && (
        <motion.span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${color}`}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 25, delay: 0.35 }}
        >
          <Check className="w-3 h-3" />
          {confidence.toFixed(1)}%
        </motion.span>
      )}
    </AnimatePresence>
  );
}

// ── Typewriter text — characters appear one by one ──────────────────────
function TypewriterText({ text, className, onDone }: { text: string; className?: string; onDone?: () => void }) {
  const [displayed, setDisplayed] = useState('');
  const indexRef = useRef(0);

  useEffect(() => {
    indexRef.current = 0;
    setDisplayed('');
    // Characters per tick — fast but visible
    const speed = Math.max(12, Math.min(25, Math.floor(text.length / 40) + 12));
    const interval = setInterval(() => {
      indexRef.current += 1;
      if (indexRef.current >= text.length) {
        setDisplayed(text);
        clearInterval(interval);
        onDone?.();
      } else {
        setDisplayed(text.slice(0, indexRef.current));
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, onDone]);

  return (
    <span className={className}>
      {displayed}
      {displayed.length < text.length && (
        <motion.span
          className="inline-block w-[2px] h-[1em] bg-sky-accent ml-0.5 align-middle"
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        />
      )}
    </span>
  );
}

// ── Form section with animated bounding box ─────────────────────────────
function FormSection({
  icon: Icon,
  title,
  phase, // 'idle' | 'scanning' | 'scanned' | 'lifted'
  children,
}: {
  icon: React.ElementType;
  title: string;
  phase: 'idle' | 'scanning' | 'scanned' | 'lifted';
  children: React.ReactNode;
}) {
  const isScanning = phase === 'scanning';
  const isScanned = phase === 'scanned' || phase === 'lifted';
  const isLifted = phase === 'lifted';

  return (
    <div className="relative">
      {/* Animated bounding box — draws itself when scanning */}
      <AnimatePresence>
        {(isScanning || isScanned) && (
          <motion.div
            className="absolute -inset-2.5 rounded-lg pointer-events-none z-10"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1 },
              exit: { opacity: 0, transition: { duration: 0.4 } },
            }}
          >
            {/* Top border draws left→right */}
            <motion.div
              className="absolute top-0 left-0 h-[2px] rounded-full"
              style={{ background: 'linear-gradient(90deg, #0EA5E9, #38BDF8)' }}
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            />
            {/* Right border draws top→bottom */}
            <motion.div
              className="absolute top-0 right-0 w-[2px] rounded-full"
              style={{ background: 'linear-gradient(180deg, #0EA5E9, #38BDF8)' }}
              initial={{ height: '0%' }}
              animate={{ height: '100%' }}
              transition={{ duration: 0.2, ease: 'easeOut', delay: 0.2 }}
            />
            {/* Bottom border draws right→left */}
            <motion.div
              className="absolute bottom-0 right-0 h-[2px] rounded-full"
              style={{ background: 'linear-gradient(270deg, #0EA5E9, #38BDF8)' }}
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 0.25, ease: 'easeOut', delay: 0.35 }}
            />
            {/* Left border draws bottom→top */}
            <motion.div
              className="absolute bottom-0 left-0 w-[2px] rounded-full"
              style={{ background: 'linear-gradient(0deg, #0EA5E9, #38BDF8)' }}
              initial={{ height: '0%' }}
              animate={{ height: '100%' }}
              transition={{ duration: 0.2, ease: 'easeOut', delay: 0.55 }}
            />
            {/* Corner dots */}
            {isScanned &&
              [
                'top-[-3px] left-[-3px]',
                'top-[-3px] right-[-3px]',
                'bottom-[-3px] left-[-3px]',
                'bottom-[-3px] right-[-3px]',
              ].map((pos, i) => (
                <motion.div
                  key={i}
                  className={`absolute ${pos} w-1.5 h-1.5 rounded-full bg-sky-accent`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 600, damping: 15, delay: 0.6 + i * 0.05 }}
                  style={{ boxShadow: '0 0 6px rgba(14,165,233,0.8)' }}
                />
              ))}
            {/* Glow shadow */}
            {isScanning && (
              <motion.div
                className="absolute inset-0 rounded-lg"
                style={{ boxShadow: '0 0 20px rgba(14,165,233,0.25), inset 0 0 20px rgba(14,165,233,0.08)' }}
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scanned checkmark */}
      <AnimatePresence>
        {isScanned && (
          <motion.div
            className="absolute -right-1 -top-1 z-20 w-5 h-5 rounded-full bg-emerald-accent flex items-center justify-center"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 20 }}
            style={{ boxShadow: '0 0 8px rgba(5,150,105,0.5)' }}
          >
            <Check className="w-3 h-3 text-white" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* "Lift off" animation — content fades and translates right when data is extracted */}
      <motion.div
        animate={
          isLifted
            ? { opacity: 0.3, x: 8, scale: 0.98 }
            : isScanned
              ? { opacity: 0.65 }
              : { opacity: phase === 'idle' ? 0.55 : 0.8 }
        }
        transition={{ type: 'spring', stiffness: 200, damping: 30 }}
      >
        <div className="flex items-center gap-2 mb-2">
          <Icon className="w-3.5 h-3.5 text-text-tertiary" />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">{title}</span>
        </div>
        {children}
      </motion.div>

      {/* "Lift off" ghost — a copy that floats toward the right panel */}
      <AnimatePresence>
        {isLifted && (
          <motion.div
            className="absolute inset-0 pointer-events-none z-30"
            initial={{ opacity: 0.7, x: 0, y: 0 }}
            animate={{ opacity: 0, x: 60, y: -10, scale: 0.85 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeIn' }}
          >
            <div className="p-1 rounded-lg bg-sky-accent/10 border border-sky-accent/30 backdrop-blur-sm">
              <div className="text-[9px] font-medium text-sky-accent uppercase tracking-wider truncate">
                {title}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Extracted field row with typewriter ──────────────────────────────────
function ExtractedFieldRow({
  field,
  index,
  visible,
}: {
  field: ExtractedField;
  index: number;
  visible: boolean;
}) {
  const [typingDone, setTypingDone] = useState(false);
  const handleDone = useCallback(() => setTypingDone(true), []);

  if (!visible) return null;

  return (
    <motion.div
      className="flex items-start justify-between gap-3 p-3 bg-bg-secondary/50 rounded-lg border border-border-card/50"
      initial={{ opacity: 0, x: 30, y: 8 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 28,
        delay: index * 0.08,
      }}
    >
      <div className="flex-1 min-w-0">
        <motion.span
          className="text-[10px] font-semibold uppercase tracking-wider text-sky-accent block"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15 }}
        >
          {field.fieldName}
        </motion.span>
        <div className="text-sm text-text-primary mt-0.5 font-mono break-words min-h-[1.4em]">
          <TypewriterText text={field.value} onDone={handleDone} />
        </div>
      </div>
      <ConfidenceBadge confidence={field.confidence} show={typingDone} />
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ── Main DocumentScan component ─────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════

export default function DocumentScan({ claim, onComplete }: DocumentScanProps) {
  const [scanPercent, setScanPercent] = useState(0); // 0–100
  const [scanDone, setScanDone] = useState(false);
  const [revealedFields, setRevealedFields] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);

  // Particles — generate a batch of random particle configs once
  const particles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        offsetX: 5 + Math.random() * 90,
        delay: Math.random() * 0.4,
      })),
    [],
  );

  // Smoothed scan progress for the glow bar (spring-driven for organic feel)
  const rawScanY = useMotionValue(0);
  const smoothScanY = useSpring(rawScanY, { stiffness: 80, damping: 20 });
  const scanTop = useTransform(smoothScanY, (v) => `${v}%`);

  const fields = useMemo(() => extractDocument(claim), [claim]);
  const metrics = useMemo(() => getExtractionMetrics(fields), [fields]);

  // ── Section phases ───────────────────────────────────────────────────
  type SectionPhase = 'idle' | 'scanning' | 'scanned' | 'lifted';

  const sectionPhases = useMemo<Record<string, SectionPhase>>(() => {
    const phases: Record<string, SectionPhase> = {};
    for (const sec of SECTION_THRESHOLDS) {
      const secY = sec.y;
      if (scanPercent >= secY + 14) {
        phases[sec.id] = 'lifted';
      } else if (scanPercent >= secY + 6) {
        phases[sec.id] = 'scanned';
      } else if (scanPercent >= secY - 6) {
        phases[sec.id] = 'scanning';
      } else {
        phases[sec.id] = 'idle';
      }
    }
    return phases;
  }, [scanPercent]);

  // ── Drive scan line (3 s linear) ─────────────────────────────────────
  useEffect(() => {
    const DURATION = 3000;
    const TICK = 16; // ~60 fps
    let elapsed = 0;
    const timer = setInterval(() => {
      elapsed += TICK;
      const pct = Math.min((elapsed / DURATION) * 100, 100);
      setScanPercent(pct);
      rawScanY.set(pct);
      if (pct >= 100) {
        clearInterval(timer);
        setScanDone(true);
      }
    }, TICK);
    return () => clearInterval(timer);
  }, [rawScanY]);

  // ── Reveal extracted fields tied to scan progress ────────────────────
  useEffect(() => {
    if (scanPercent < 8) return;
    // Map scan % to how many fields should be visible
    const fieldCount = Math.min(fields.length, Math.floor((scanPercent / 100) * fields.length * 1.15));
    setRevealedFields(fieldCount);
  }, [scanPercent, fields.length]);

  // ── Timer ────────────────────────────────────────────────────────────
  useEffect(() => {
    const t = setInterval(() => setElapsedTime((p) => p + 0.1), 100);
    return () => clearInterval(t);
  }, []);

  // ── Auto-advance ────────────────────────────────────────────────────
  useEffect(() => {
    if (scanDone && revealedFields >= fields.length) {
      const t = setTimeout(onComplete, 2200);
      return () => clearTimeout(t);
    }
  }, [scanDone, revealedFields, fields.length, onComplete]);

  // ── Active particle burst — regenerates each cycle ───────────────────
  const [particleCycle, setParticleCycle] = useState(0);
  useEffect(() => {
    if (scanDone) return;
    const t = setInterval(() => setParticleCycle((c) => c + 1), 900);
    return () => clearInterval(t);
  }, [scanDone]);

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Two-panel layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ────────────────────── LEFT PANEL — Document ────────────────── */}
        <motion.div
          className="relative bg-bg-card border border-border-card rounded-xl overflow-hidden"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 25 }}
        >
          {/* Header */}
          <div className="px-5 py-3 border-b border-border-card flex items-center gap-2">
            <FileText className="w-4 h-4 text-sky-accent" />
            <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Document Scan
            </span>
            <AnimatePresence>
              {scanDone && (
                <motion.span
                  className="ml-auto text-[11px] font-medium text-emerald-accent bg-emerald-accent/10 px-2.5 py-1 rounded-full flex items-center gap-1"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                >
                  <Check className="w-3 h-3" /> Scan Complete
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* Document body with scan effect */}
          <div className="relative p-5 space-y-5">
            {/* ── SCAN LINE ── */}
            {!scanDone && (
              <motion.div
                className="absolute left-0 right-0 z-30 pointer-events-none"
                style={{ top: scanTop }}
              >
                {/* Trailing glow (above the line) */}
                <div
                  className="absolute left-0 right-0 bottom-full"
                  style={{
                    height: 60,
                    background:
                      'linear-gradient(to top, rgba(14,165,233,0.12) 0%, rgba(14,165,233,0.03) 60%, transparent 100%)',
                    pointerEvents: 'none',
                  }}
                />
                {/* Main bar */}
                <div
                  style={{
                    height: 4,
                    background: 'linear-gradient(90deg, transparent 0%, #0EA5E9 15%, #38BDF8 50%, #0EA5E9 85%, transparent 100%)',
                    boxShadow:
                      '0 0 12px 2px rgba(14,165,233,0.7), 0 0 30px 6px rgba(14,165,233,0.35), 0 0 60px 12px rgba(14,165,233,0.15)',
                  }}
                />
                {/* Leading subtle glow (below the line) */}
                <div
                  className="absolute left-0 right-0 top-full"
                  style={{
                    height: 20,
                    background:
                      'linear-gradient(to bottom, rgba(14,165,233,0.08) 0%, transparent 100%)',
                    pointerEvents: 'none',
                  }}
                />
                {/* ── Particles ── */}
                <div className="absolute inset-x-0 top-0 h-0">
                  {particles.map((p) => (
                    <ScanParticle key={`${p.id}-${particleCycle}`} delay={p.delay} offsetX={p.offsetX} />
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── Form sections ── */}
            <FormSection
              icon={User}
              title="Policyholder Information"
              phase={sectionPhases['personal'] ?? 'idle'}
            >
              <div className="grid grid-cols-2 gap-2 text-xs text-text-secondary">
                <div>{claim.policyholder.fullName}</div>
                <div>{claim.policyholder.phone}</div>
              </div>
            </FormSection>

            <FormSection
              icon={FileText}
              title="Policy Details"
              phase={sectionPhases['policy'] ?? 'idle'}
            >
              <div className="grid grid-cols-2 gap-2 text-xs text-text-secondary">
                <div>{claim.policy.number}</div>
                <div>{claim.policy.insurer}</div>
              </div>
            </FormSection>

            {claim.vehicle && (
              <FormSection
                icon={Car}
                title="Vehicle Details"
                phase={sectionPhases['vehicle'] ?? 'idle'}
              >
                <div className="grid grid-cols-2 gap-2 text-xs text-text-secondary">
                  <div>
                    {claim.vehicle.make} {claim.vehicle.model} {claim.vehicle.year}
                  </div>
                  <div>{claim.vehicle.registration}</div>
                </div>
              </FormSection>
            )}

            <FormSection
              icon={MapPin}
              title="Incident Details"
              phase={sectionPhases['incident'] ?? 'idle'}
            >
              <div className="text-xs text-text-secondary space-y-1">
                <div>
                  {claim.incident.date} at {claim.incident.time}
                </div>
                <div>{claim.incident.location}</div>
                <div className="line-clamp-2">{claim.incident.description}</div>
              </div>
            </FormSection>

            <FormSection
              icon={DollarSign}
              title="Claim Amount"
              phase={sectionPhases['financial'] ?? 'idle'}
            >
              <div className="text-sm font-semibold text-gold-accent">
                {formatCurrency(claim.claimAmount)}
              </div>
            </FormSection>

            {claim.thirdParty && (
              <FormSection
                icon={Users}
                title="Third Party"
                phase={sectionPhases['third-party'] ?? 'idle'}
              >
                <div className="text-xs text-text-secondary">
                  {claim.thirdParty.vehicle} — {claim.thirdParty.registration}
                </div>
              </FormSection>
            )}
          </div>
        </motion.div>

        {/* ────────────────────── RIGHT PANEL — Extracted Data ─────────── */}
        <motion.div
          className="bg-bg-card border border-border-card rounded-xl overflow-hidden flex flex-col"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 25, delay: 0.15 }}
        >
          {/* Header */}
          <div className="px-5 py-3 border-b border-border-card flex items-center gap-2">
            <Zap className="w-4 h-4 text-gold-accent" />
            <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Extracted Data
            </span>
            <span className="ml-auto text-[11px] font-medium text-text-tertiary">
              {Math.min(revealedFields, fields.length)}/{fields.length} fields
            </span>
          </div>

          {/* Fields list */}
          <div className="p-5 space-y-3 flex-1 overflow-y-auto max-h-[520px]">
            {fields.map((field, i) => (
              <ExtractedFieldRow key={field.fieldName} field={field} index={i} visible={i < revealedFields} />
            ))}

            {/* Placeholder skeleton slots for fields not yet revealed */}
            {Array.from({ length: Math.max(0, fields.length - revealedFields) }).map((_, i) => (
              <div
                key={`ph-${i}`}
                className="flex items-center gap-3 p-3 bg-bg-secondary/20 rounded-lg border border-border-card/30"
              >
                <div className="flex-1 space-y-2">
                  <div className="h-2 w-20 bg-border-card/40 rounded animate-pulse" />
                  <div className="h-3 w-40 bg-border-card/30 rounded animate-pulse" />
                </div>
                <div className="h-5 w-14 bg-border-card/30 rounded-full animate-pulse" />
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ────────────────────── BOTTOM BAR — Metrics ───────────────────── */}
      <motion.div
        className="mt-6 bg-bg-card border border-border-card rounded-xl px-6 py-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 25, delay: 0.3 }}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
              Fields Extracted
            </span>
            <p className="text-xl font-bold text-text-primary mt-1">
              {Math.min(revealedFields, fields.length)}
              <span className="text-text-tertiary">/{fields.length}</span>
            </p>
          </div>
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
              Avg. Confidence
            </span>
            <p className="text-xl font-bold text-emerald-accent mt-1">
              {scanDone ? `${metrics.averageConfidence}%` : '—'}
            </p>
          </div>
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary flex items-center gap-1">
              <Clock className="w-3 h-3" /> Processing Time
            </span>
            <p className="text-xl font-bold text-sky-accent mt-1">{elapsedTime.toFixed(1)}s</p>
          </div>
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
              Manual Equivalent
            </span>
            <p className="text-xl font-bold text-text-tertiary mt-1 line-through decoration-rose-accent/60">
              ~25 minutes
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
