'use client';

import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Calculator } from 'lucide-react';
import BeforeAfterComparison from '@/components/analytics/BeforeAfterComparison';
import ProcessingTimeChart from '@/components/analytics/ProcessingTimeChart';
import FraudSavingsChart from '@/components/analytics/FraudSavingsChart';
import ROICalculator from '@/components/analytics/ROICalculator';

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-bg-primary p-4 md:p-6 lg:p-8 space-y-10">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-text-primary text-2xl md:text-3xl font-bold">
          Analytics &amp; ROI Dashboard
        </h1>
        <p className="text-text-secondary text-sm mt-1">
          Quantifying the business impact of AI-powered claims processing across your organization
        </p>
      </motion.div>

      {/* Row 1: Before & After Comparison */}
      <section>
        <motion.div
          className="flex items-center gap-2 mb-5"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3 }}
        >
          <BarChart3 className="w-5 h-5 text-sky-accent" />
          <h2 className="text-text-primary text-lg font-semibold">
            Before &amp; After: Key Performance Metrics
          </h2>
        </motion.div>
        <BeforeAfterComparison />
      </section>

      {/* Row 2: Charts side by side */}
      <section>
        <motion.div
          className="flex items-center gap-2 mb-5"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3 }}
        >
          <TrendingUp className="w-5 h-5 text-emerald-accent" />
          <h2 className="text-text-primary text-lg font-semibold">
            Processing &amp; Savings Analytics
          </h2>
        </motion.div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ProcessingTimeChart />
          <FraudSavingsChart />
        </div>
      </section>

      {/* Row 3: ROI Calculator */}
      <section>
        <motion.div
          className="flex items-center gap-2 mb-5"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3 }}
        >
          <Calculator className="w-5 h-5 text-gold-accent" />
          <h2 className="text-text-primary text-lg font-semibold">
            ROI Calculator
          </h2>
        </motion.div>
        <ROICalculator />
      </section>
    </div>
  );
}
