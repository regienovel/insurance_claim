'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Search, ArrowUpDown, Calendar, Banknote, Filter } from 'lucide-react';
import type { Claim, ClaimStatus } from '@/lib/engine/claimGenerator';
import { useDemoStore } from '@/lib/store/demoStore';
import ClaimCard from './ClaimCard';
import { staggerContainer } from '@/lib/utils/animations';

interface ClaimsFeedProps {
  claims: Claim[];
}

type SortKey = 'date' | 'amount' | 'status';

const statusOrder: Record<ClaimStatus, number> = {
  submitted: 0,
  scanning: 1,
  assessing: 2,
  'fraud-check': 3,
  approved: 4,
  flagged: 5,
  declined: 6,
  paid: 7,
};

export default function ClaimsFeed({ claims }: ClaimsFeedProps) {
  const router = useRouter();
  const setCurrentClaim = useDemoStore((s) => s.setCurrentClaim);

  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortAsc, setSortAsc] = useState(false);
  const [statusFilter, setStatusFilter] = useState<ClaimStatus | 'all'>('all');

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const filtered = useMemo(() => {
    let result = [...claims];

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.id.toLowerCase().includes(q) ||
          c.policyholder.fullName.toLowerCase().includes(q) ||
          c.status.toLowerCase().includes(q)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter((c) => c.status === statusFilter);
    }

    // Sort
    result.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'date':
          cmp = new Date(a.dateSubmitted).getTime() - new Date(b.dateSubmitted).getTime();
          break;
        case 'amount':
          cmp = a.claimAmount - b.claimAmount;
          break;
        case 'status':
          cmp = statusOrder[a.status] - statusOrder[b.status];
          break;
      }
      return sortAsc ? cmp : -cmp;
    });

    return result;
  }, [claims, search, sortKey, sortAsc, statusFilter]);

  const handleClaimClick = (claim: Claim) => {
    setCurrentClaim(claim);
    router.push('/processor');
  };

  const sortBtnClass = (key: SortKey) =>
    `flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
      sortKey === key
        ? 'bg-sky-accent/15 text-sky-accent'
        : 'bg-bg-secondary text-text-tertiary hover:text-text-secondary'
    }`;

  const statusOptions: { value: ClaimStatus | 'all'; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'submitted', label: 'Submitted' },
    { value: 'scanning', label: 'Scanning' },
    { value: 'assessing', label: 'Assessing' },
    { value: 'fraud-check', label: 'Fraud Check' },
    { value: 'approved', label: 'Approved' },
    { value: 'flagged', label: 'Flagged' },
    { value: 'declined', label: 'Declined' },
    { value: 'paid', label: 'Paid' },
  ];

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Search */}
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, claim ID, or status..."
            className="w-full rounded-lg border border-border-card bg-bg-secondary py-2 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-tertiary focus:border-sky-accent/50 focus:outline-none focus:ring-1 focus:ring-sky-accent/30"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Status filter */}
          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-text-tertiary" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ClaimStatus | 'all')}
              className="rounded-lg border border-border-card bg-bg-secondary px-2.5 py-1.5 text-xs text-text-secondary focus:border-sky-accent/50 focus:outline-none"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort buttons */}
          <button className={sortBtnClass('date')} onClick={() => handleSort('date')}>
            <Calendar className="h-3 w-3" />
            Date
            <ArrowUpDown className="h-3 w-3" />
          </button>
          <button className={sortBtnClass('amount')} onClick={() => handleSort('amount')}>
            <Banknote className="h-3 w-3" />
            Amount
            <ArrowUpDown className="h-3 w-3" />
          </button>
          <button className={sortBtnClass('status')} onClick={() => handleSort('status')}>
            <ArrowUpDown className="h-3 w-3" />
            Status
          </button>

          {/* Count */}
          <span className="text-xs text-text-tertiary ml-2">
            {filtered.length} claim{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Claims list */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-2"
      >
        {filtered.map((claim) => (
          <ClaimCard
            key={claim.id}
            claim={claim}
            onClick={() => handleClaimClick(claim)}
          />
        ))}

        {filtered.length === 0 && (
          <div className="flex items-center justify-center rounded-xl border border-border-card bg-bg-card py-16">
            <p className="text-sm text-text-tertiary">No claims match your filters.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
