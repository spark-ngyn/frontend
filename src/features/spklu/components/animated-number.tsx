'use client';

import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { formatNumber } from '../lib/format';

interface AnimatedNumberProps {
  value: number;
  digits?: number;
  /** Formats the tweened value; defaults to Indonesian grouping. */
  format?: (value: number) => string;
  className?: string;
}

/**
 * Tweens between values when data changes (weights, refresh), so a jump reads as a change
 * instead of a flicker. Writes textContent directly: no re-render per frame.
 */
export function AnimatedNumber({ value, digits = 0, format, className }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);
  const reduce = useReducedMotion();
  const render = format ?? ((v: number) => formatNumber(v, digits));

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const from = previous.current;
    previous.current = value;
    if (reduce || from === value) {
      node.textContent = render(value);
      return;
    }
    const controls = animate(from, value, {
      duration: 0.45,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (v) => {
        node.textContent = render(v);
      }
    });
    return () => controls.stop();
    // render is derived from stable props
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {render(value)}
    </span>
  );
}
