'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { BarChart3, Brain, ShieldAlert, TrendingUp } from 'lucide-react';
import { useEffect } from 'react';
import { useDemoStore } from '@/lib/store/demoStore';
import DemoControls from '@/components/controls/DemoControls';

const navItems = [
  { href: '/', label: 'Command Centre', icon: BarChart3, key: '1' },
  { href: '/processor', label: 'AI Processor', icon: Brain, key: '2' },
  { href: '/fraud-gallery', label: 'Fraud Gallery', icon: ShieldAlert, key: '3' },
  { href: '/analytics', label: 'Analytics & ROI', icon: TrendingUp, key: '4' },
];

export default function Navigation() {
  const pathname = usePathname();
  const showControls = useDemoStore((s) => s.showControls);
  const toggleControls = useDemoStore((s) => s.toggleControls);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        toggleControls();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [toggleControls]);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border-card bg-bg-primary/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1920px] items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-accent/20">
              <Brain className="h-5 w-5 text-emerald-accent" />
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-text-primary">
                AI Claims Intelligence
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-widest text-text-tertiary">
                Ghana Insurance Demo
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <motion.div
                    className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-text-primary'
                        : 'text-text-tertiary hover:text-text-secondary'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                    <span className="ml-1 text-[10px] text-text-tertiary">[{item.key}]</span>
                    {isActive && (
                      <motion.div
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-lg bg-bg-card border border-border-card"
                        style={{ zIndex: -1 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    )}
                  </motion.div>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full bg-emerald-accent/10 px-3 py-1.5">
              <div className="h-2 w-2 rounded-full bg-emerald-accent animate-pulse" />
              <span className="text-xs font-medium text-emerald-accent">AI Active</span>
            </div>
            <button
              onClick={toggleControls}
              className="rounded-lg border border-border-card bg-bg-card px-3 py-1.5 text-xs text-text-tertiary hover:text-text-secondary transition-colors"
            >
              Ctrl+Shift+D
            </button>
          </div>
        </div>
      </nav>

      {showControls && <DemoControls />}
    </>
  );
}
