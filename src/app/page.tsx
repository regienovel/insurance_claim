'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDemoStore } from '@/lib/store/demoStore';
import { generateClaims } from '@/lib/engine/claimGenerator';
import StatsBar from '@/components/command-centre/StatsBar';
import ClaimsPipeline from '@/components/command-centre/ClaimsPipeline';
import ClaimsFeed from '@/components/command-centre/ClaimsFeed';
import { fadeIn } from '@/lib/utils/animations';

export default function CommandCentrePage() {
  const claims = useDemoStore((s) => s.claims);
  const setClaims = useDemoStore((s) => s.setClaims);
  const setStats = useDemoStore((s) => s.setStats);

  useEffect(() => {
    if (claims.length === 0) {
      const generated = generateClaims(40);
      setClaims(generated);
      setStats({
        claimsToday: 147,
        aiProcessed: 118,
        avgProcessingTime: 42,
        fraudPrevented: 287450,
        customerSatisfaction: 94.2,
      });
    }
  }, [claims.length, setClaims, setStats]);

  return (
    <div className="mx-auto max-w-[1920px] px-6 py-6 space-y-8">
      {/* Page header */}
      <motion.div variants={fadeIn} initial="hidden" animate="visible">
        <h2 className="text-xl font-semibold text-text-primary">Claims Command Centre</h2>
        <p className="mt-1 text-sm text-text-tertiary">
          Real-time overview of your claims pipeline and AI processing performance.
        </p>
      </motion.div>

      {/* Stats bar */}
      <section>
        <StatsBar />
      </section>

      {/* Pipeline */}
      <section className="space-y-3">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-text-tertiary">
            Claims Pipeline
          </h3>
          <div className="h-px flex-1 bg-border-card" />
        </div>
        <ClaimsPipeline />
      </section>

      {/* Claims feed */}
      <section className="space-y-3">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-text-tertiary">
            Recent Claims
          </h3>
          <div className="h-px flex-1 bg-border-card" />
        </div>
        <ClaimsFeed claims={claims} />
      </section>
    </div>
  );
}
