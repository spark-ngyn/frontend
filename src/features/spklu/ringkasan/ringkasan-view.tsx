'use client';

import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { buildNotifications } from '../lib/notifications';
import { useSpark } from '../store';
import { DecisionsPanel } from './decisions-panel';
import { EnergyChart } from './energy-chart';
import { KpiRow } from './kpi-row';
import { NetworkAlert } from './network-alert';
import { PrioritySection } from './priority-section';
import { UtilizationPanel } from './utilization-panel';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/** First-paint entrance only: mounts once, never replays on data changes. */
function FadeUp({ order, children }: { order: number; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT, delay: order * 0.05 }}
    >
      {children}
    </motion.div>
  );
}

export function RingkasanView() {
  const { data } = useSpark();
  const [alertOpen, setAlertOpen] = useState(true);
  const feeders = useMemo(() => buildNotifications(data), [data]);
  const critical = feeders.filter((n) => n.tone === 'critical');

  return (
    // reducedMotion='user': keeps the fades, drops the movement for people who ask for less motion.
    <MotionConfig reducedMotion='user'>
      <div className='relative flex flex-col'>
        <AnimatePresence mode='popLayout'>
          {alertOpen && critical.length > 0 && (
            <motion.div
              key='alert'
              className='mb-5'
              exit={{
                opacity: 0,
                scale: 0.98,
                transition: { duration: 0.15, ease: EASE_OUT }
              }}
            >
              <FadeUp order={0}>
                <NetworkAlert
                  critical={critical}
                  nearCount={feeders.length - critical.length}
                  onDismiss={() => setAlertOpen(false)}
                />
              </FadeUp>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Slides up (transform only) into the space the dismissed banner leaves. */}
        <motion.div
          layout='position'
          transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
          className='flex flex-col gap-5'
        >
          <FadeUp order={1}>
            <KpiRow />
          </FadeUp>
          <FadeUp order={2}>
            <PrioritySection />
          </FadeUp>
          <FadeUp order={3}>
            <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-[358fr_358fr_380fr]'>
              <DecisionsPanel />
              <UtilizationPanel />
              <div className='flex md:col-span-2 xl:col-span-1 [&>section]:flex-1'>
                <EnergyChart />
              </div>
            </div>
          </FadeUp>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
