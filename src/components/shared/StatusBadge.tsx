'use client';

import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

type Status =
  | 'submitted'
  | 'scanning'
  | 'assessing'
  | 'fraud-check'
  | 'approved'
  | 'flagged'
  | 'declined'
  | 'paid';

interface StatusBadgeProps {
  status: Status;
}

const statusConfig: Record<
  Status,
  {
    label: string;
    bg: string;
    text: string;
    dot: string;
    pulse?: boolean;
    icon?: 'check';
  }
> = {
  submitted: {
    label: 'Submitted',
    bg: 'bg-gray-500/15',
    text: 'text-gray-400',
    dot: 'bg-gray-400',
  },
  scanning: {
    label: 'Scanning',
    bg: 'bg-sky-accent/15',
    text: 'text-sky-accent',
    dot: 'bg-sky-accent',
    pulse: true,
  },
  assessing: {
    label: 'Assessing',
    bg: 'bg-sky-accent/15',
    text: 'text-sky-accent',
    dot: 'bg-sky-accent',
  },
  'fraud-check': {
    label: 'Fraud Check',
    bg: 'bg-amber-accent/15',
    text: 'text-amber-accent',
    dot: 'bg-amber-accent',
    pulse: true,
  },
  approved: {
    label: 'Approved',
    bg: 'bg-emerald-accent/15',
    text: 'text-emerald-accent',
    dot: 'bg-emerald-accent',
  },
  flagged: {
    label: 'Flagged',
    bg: 'bg-rose-accent/15',
    text: 'text-rose-accent',
    dot: 'bg-rose-accent',
  },
  declined: {
    label: 'Declined',
    bg: 'bg-rose-accent/15',
    text: 'text-rose-accent',
    dot: 'bg-rose-accent',
  },
  paid: {
    label: 'Paid',
    bg: 'bg-emerald-accent/15',
    text: 'text-emerald-accent',
    dot: 'bg-emerald-accent',
    icon: 'check',
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${config.bg} ${config.text}`}
    >
      {/* Dot indicator or check icon */}
      {config.icon === 'check' ? (
        <Check className="h-3 w-3" />
      ) : (
        <span className="relative flex h-2 w-2">
          {config.pulse && (
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${config.dot}`}
            />
          )}
          <span
            className={`relative inline-flex h-2 w-2 rounded-full ${config.dot}`}
          />
        </span>
      )}
      {config.label}
    </motion.span>
  );
}
