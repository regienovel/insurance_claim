import type { Variants, Transition } from 'framer-motion';

export const fadeIn: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

export const slideUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

export const slideRight: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.35, ease: 'easeOut' },
  },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export const stampAnimation: Variants = {
  hidden: {
    opacity: 0,
    scale: 1.8,
    rotate: -12,
    y: -30,
  },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 8,           // very bouncy — strong visible bounce that settles
      mass: 1.2,
      restDelta: 0.001,
    },
  },
};

export const scanLineAnimation = {
  animate: {
    y: ['0%', '100%'],
    transition: {
      duration: 3,
      ease: 'linear',
    },
  },
};

export const typewriterVariants: Variants = {
  hidden: { opacity: 0, width: 0 },
  visible: {
    opacity: 1,
    width: 'auto',
    transition: {
      duration: 0.8,
      ease: 'easeOut',
    },
  },
};

export const pulseGlow = {
  animate: {
    boxShadow: [
      '0 0 0px rgba(5, 150, 105, 0)',
      '0 0 20px rgba(5, 150, 105, 0.4)',
      '0 0 0px rgba(5, 150, 105, 0)',
    ],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

export const counterSpring: Transition = {
  type: 'spring',
  stiffness: 100,
  damping: 30,
};
