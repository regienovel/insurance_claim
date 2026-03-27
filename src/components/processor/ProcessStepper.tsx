'use client';

import { motion } from 'framer-motion';
import { FileText, Search, Camera, Shield, CheckCircle } from 'lucide-react';

interface ProcessStepperProps {
  currentStage: number;
}

const stages = [
  { id: 1, label: 'Document Received', icon: FileText },
  { id: 2, label: 'AI Document Scan', icon: Search },
  { id: 3, label: 'Damage Assessment', icon: Camera },
  { id: 4, label: 'Fraud Analysis', icon: Shield },
  { id: 5, label: 'Decision', icon: CheckCircle },
];

export default function ProcessStepper({ currentStage }: ProcessStepperProps) {
  return (
    <div className="w-full px-4 py-6">
      <div className="flex items-center justify-between">
        {stages.map((stage, index) => {
          const isCompleted = currentStage > stage.id;
          const isCurrent = currentStage === stage.id;
          const isFuture = currentStage < stage.id;
          const Icon = stage.icon;

          return (
            <div key={stage.id} className="flex items-center flex-1 last:flex-none">
              {/* Stage circle + label */}
              <div className="flex flex-col items-center relative">
                {/* Glow behind current stage */}
                {isCurrent && (
                  <motion.div
                    className="absolute -inset-3 rounded-full"
                    animate={{
                      boxShadow: [
                        '0 0 0px rgba(14, 165, 233, 0)',
                        '0 0 24px rgba(14, 165, 233, 0.5)',
                        '0 0 0px rgba(14, 165, 233, 0)',
                      ],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                )}

                {/* Circle */}
                <motion.div
                  className={`
                    relative z-10 flex items-center justify-center w-12 h-12 rounded-full border-2 transition-colors duration-300
                    ${isCompleted
                      ? 'bg-emerald-accent/20 border-emerald-accent'
                      : isCurrent
                        ? 'bg-sky-accent/20 border-sky-accent'
                        : 'bg-bg-card border-border-card'
                    }
                  `}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  {isCompleted ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                    >
                      <CheckCircle className="w-5 h-5 text-emerald-accent" />
                    </motion.div>
                  ) : (
                    <Icon
                      className={`w-5 h-5 ${
                        isCurrent ? 'text-sky-accent' : 'text-text-tertiary'
                      }`}
                    />
                  )}
                </motion.div>

                {/* Label */}
                <motion.span
                  className={`
                    mt-2 text-[11px] font-medium uppercase tracking-wider text-center whitespace-nowrap
                    ${isCompleted
                      ? 'text-emerald-accent'
                      : isCurrent
                        ? 'text-sky-accent'
                        : 'text-text-tertiary'
                    }
                  `}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 + 0.15 }}
                >
                  {stage.label}
                </motion.span>
              </div>

              {/* Connecting line */}
              {index < stages.length - 1 && (
                <div className="flex-1 mx-3 h-0.5 bg-border-card relative overflow-hidden rounded-full mt-[-20px]">
                  <motion.div
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{
                      background: isCompleted
                        ? '#059669'
                        : isCurrent
                          ? 'linear-gradient(90deg, #059669, #0EA5E9)'
                          : 'transparent',
                    }}
                    initial={{ width: '0%' }}
                    animate={{
                      width: isCompleted ? '100%' : isCurrent ? '50%' : '0%',
                    }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  />
                  {/* Shimmer on current line */}
                  {isCurrent && (
                    <motion.div
                      className="absolute inset-y-0 w-8 rounded-full"
                      style={{
                        background:
                          'linear-gradient(90deg, transparent, rgba(14, 165, 233, 0.6), transparent)',
                      }}
                      animate={{ left: ['-10%', '110%'] }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
