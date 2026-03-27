'use client';

import { motion } from 'framer-motion';
import { Car, Clock, Cpu } from 'lucide-react';
import type { Claim } from '@/lib/engine/claimGenerator';
import StatusBadge from '@/components/shared/StatusBadge';
import { formatCurrency, formatDate, formatTime } from '@/lib/utils/formatters';
import { fadeIn } from '@/lib/utils/animations';

interface ClaimCardProps {
  claim: Claim;
  onClick?: () => void;
}

const priorityBorder: Record<string, string> = {
  low: 'border-l-gray-500',
  medium: 'border-l-sky-accent',
  high: 'border-l-amber-accent',
  urgent: 'border-l-rose-accent',
};

const priorityLabel: Record<string, { text: string; color: string }> = {
  low: { text: 'Low', color: 'text-gray-500' },
  medium: { text: 'Medium', color: 'text-sky-accent' },
  high: { text: 'High', color: 'text-amber-accent' },
  urgent: { text: 'Urgent', color: 'text-rose-accent' },
};

export default function ClaimCard({ claim, onClick }: ClaimCardProps) {
  const pl = priorityLabel[claim.priority] ?? priorityLabel.low;

  return (
    <motion.div
      variants={fadeIn}
      whileHover={{ scale: 1.005 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      onClick={onClick}
      className={`cursor-pointer rounded-xl border border-border-card bg-bg-card p-4 transition-colors hover:border-sky-accent/30 border-l-[3px] ${priorityBorder[claim.priority] ?? 'border-l-gray-500'}`}
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Left: ID + name */}
        <div className="flex-shrink-0 min-w-[200px]">
          <p className="text-sm font-semibold text-text-primary font-mono tracking-tight">
            {claim.id}
          </p>
          <p className="mt-0.5 text-sm text-text-secondary">
            {claim.policyholder.fullName}
          </p>
          <span className={`mt-1 inline-block text-[10px] font-semibold uppercase tracking-wider ${pl.color}`}>
            {pl.text}
          </span>
        </div>

        {/* Center: policy type, vehicle, date */}
        <div className="flex flex-1 flex-wrap items-center gap-3">
          {/* Policy type badge */}
          <span className="rounded-md bg-bg-secondary px-2.5 py-1 text-xs font-medium text-text-secondary">
            {claim.policy.type}
          </span>

          {/* Vehicle info */}
          {claim.vehicle && (
            <span className="flex items-center gap-1.5 text-xs text-text-tertiary">
              <Car className="h-3.5 w-3.5" />
              {claim.vehicle.make} {claim.vehicle.model} {claim.vehicle.year} &middot;{' '}
              <span className="font-mono text-[11px]">{claim.vehicle.registration}</span>
            </span>
          )}

          {/* Date submitted */}
          <span className="flex items-center gap-1 text-xs text-text-tertiary">
            <Clock className="h-3 w-3" />
            {formatDate(claim.dateSubmitted)} &middot; {formatTime(claim.dateSubmitted)}
          </span>
        </div>

        {/* Right: amount, status, confidence, processing time */}
        <div className="flex flex-shrink-0 items-center gap-4">
          {/* Claim amount */}
          <div className="text-right">
            <p className="text-sm font-bold text-text-primary">
              {formatCurrency(claim.claimAmount)}
            </p>
            <p className="text-[10px] text-text-tertiary mt-0.5">Claim amount</p>
          </div>

          {/* Status */}
          <StatusBadge status={claim.status} />

          {/* AI Confidence */}
          <div className="hidden lg:flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 text-sky-accent" />
            <span className="text-xs font-semibold text-text-secondary">
              {claim.aiConfidence}%
            </span>
          </div>

          {/* Processing time */}
          <div className="hidden xl:block text-right">
            <p className="text-xs font-medium text-text-secondary">{claim.processingTime}</p>
            <p className="text-[9px] text-text-tertiary">processing</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
