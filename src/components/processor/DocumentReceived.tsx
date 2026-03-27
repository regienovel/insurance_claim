'use client';

import { motion } from 'framer-motion';
import { Brain, FileText, User, Car, MapPin, DollarSign, Users } from 'lucide-react';
import { type Claim } from '@/lib/engine/claimGenerator';
import { formatCurrency } from '@/lib/utils/formatters';
import { fadeIn } from '@/lib/utils/animations';

interface DocumentReceivedProps {
  claim: Claim;
  onProcess: () => void;
}

function SectionHeader({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border-card">
      <Icon className="w-4 h-4 text-sky-accent" />
      <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
        {title}
      </h3>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="mb-2">
      <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
        {label}
      </span>
      <p className="text-sm text-text-primary mt-0.5">{value}</p>
    </div>
  );
}

export default function DocumentReceived({ claim, onProcess }: DocumentReceivedProps) {
  return (
    <motion.div
      className="flex flex-col items-center w-full max-w-3xl mx-auto"
      variants={fadeIn}
      initial="hidden"
      animate="visible"
    >
      {/* Document card */}
      <motion.div
        className="w-full bg-bg-card border border-border-card rounded-xl overflow-hidden shadow-2xl"
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        {/* Header bar */}
        <div className="bg-gradient-to-r from-sky-accent/10 via-bg-secondary to-sky-accent/5 px-6 py-4 border-b border-border-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-sky-accent/20 flex items-center justify-center">
                <FileText className="w-5 h-5 text-sky-accent" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-text-primary">
                  Motor Insurance Claim Form
                </h2>
                <p className="text-xs text-text-secondary">{claim.policy.insurer}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-text-tertiary uppercase tracking-wider">Claim ID</p>
              <p className="text-sm font-mono font-semibold text-gold-accent">{claim.id}</p>
            </div>
          </div>
        </div>

        {/* Form body */}
        <div className="p-6 space-y-6">
          {/* Policyholder information */}
          <div>
            <SectionHeader icon={User} title="Policyholder Information" />
            <div className="grid grid-cols-2 gap-x-8 gap-y-1">
              <Field label="Full Name" value={claim.policyholder.fullName} />
              <Field label="Policy Number" value={claim.policy.number} />
              <Field label="Phone" value={claim.policyholder.phone} />
              <Field label="Email" value={claim.policyholder.email} />
              <Field label="Policy Type" value={claim.policy.type} />
              <Field label="Insurer" value={claim.policy.insurer} />
            </div>
          </div>

          {/* Vehicle details */}
          {claim.vehicle && (
            <div>
              <SectionHeader icon={Car} title="Vehicle Details" />
              <div className="grid grid-cols-2 gap-x-8 gap-y-1">
                <Field
                  label="Vehicle"
                  value={`${claim.vehicle.make} ${claim.vehicle.model} ${claim.vehicle.year}`}
                />
                <Field label="Colour" value={claim.vehicle.color} />
                <Field label="Registration" value={claim.vehicle.registration} />
                <Field label="Category" value={claim.vehicle.tier} />
              </div>
            </div>
          )}

          {/* Incident details */}
          <div>
            <SectionHeader icon={MapPin} title="Incident Details" />
            <div className="grid grid-cols-2 gap-x-8 gap-y-1">
              <Field label="Date" value={claim.incident.date} />
              <Field label="Time" value={claim.incident.time} />
              <Field label="Location" value={claim.incident.location} />
              <Field label="Type" value={claim.incident.type} />
            </div>
            <div className="mt-2">
              <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Description
              </span>
              <p className="text-sm text-text-primary mt-0.5 leading-relaxed bg-bg-secondary/50 rounded-lg p-3 border border-border-card/50">
                {claim.incident.description}
              </p>
            </div>
          </div>

          {/* Claim amount */}
          <div>
            <SectionHeader icon={DollarSign} title="Claim Amount" />
            <div className="bg-gradient-to-r from-gold-accent/10 to-transparent rounded-lg p-4 border border-gold-accent/20">
              <span className="text-3xl font-bold text-gold-accent">
                {formatCurrency(claim.claimAmount)}
              </span>
            </div>
          </div>

          {/* Third party */}
          {claim.thirdParty && (
            <div>
              <SectionHeader icon={Users} title="Third Party Information" />
              <div className="grid grid-cols-2 gap-x-8 gap-y-1">
                <Field label="Vehicle" value={claim.thirdParty.vehicle} />
                <Field label="Registration" value={claim.thirdParty.registration} />
                <Field label="Insurer" value={claim.thirdParty.insurer} />
              </div>
            </div>
          )}

          {/* Signature area */}
          <div className="flex items-center justify-between pt-4 border-t border-border-card">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Signature
              </span>
              <div className="mt-1 w-48 h-10 border-b-2 border-dashed border-border-card flex items-end pb-1">
                <span className="text-sm italic text-text-tertiary/60 font-serif">
                  {claim.policyholder.fullName}
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Date
              </span>
              <p className="text-sm text-text-secondary mt-0.5">{claim.incident.date}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Process button */}
      <motion.button
        onClick={onProcess}
        className="mt-8 relative group flex items-center gap-3 px-8 py-4 bg-emerald-accent text-white font-semibold text-base rounded-xl overflow-hidden transition-all duration-300 hover:bg-emerald-accent/90"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
      >
        {/* Glow effect */}
        <motion.div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle at center, rgba(5, 150, 105, 0.4) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            boxShadow: '0 0 30px rgba(5, 150, 105, 0.4), 0 0 60px rgba(5, 150, 105, 0.2)',
          }}
        />
        <Brain className="w-5 h-5 relative z-10" />
        <span className="relative z-10">Process with AI</span>
      </motion.button>
    </motion.div>
  );
}
