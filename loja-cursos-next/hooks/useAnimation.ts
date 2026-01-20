"use client";

import { useMemo } from 'react';
import { Variants } from 'framer-motion';

interface UseAnimationOptions {
  delay?: number;
  duration?: number;
}

export function useAnimation({ delay = 0, duration = 0.45 }: UseAnimationOptions = {}) {
  const fadeUp = useMemo<Variants>(
    () => ({
      hidden: { opacity: 0, y: 16 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration, delay, ease: 'easeOut' }
      }
    }),
    [delay, duration]
  );

  const scaleIn = useMemo<Variants>(
    () => ({
      hidden: { opacity: 0, scale: 0.95 },
      visible: { opacity: 1, scale: 1, transition: { duration: 0.3, ease: 'easeOut', delay } }
    }),
    [delay]
  );

  return {
    fadeUp,
    scaleIn
  };
}
