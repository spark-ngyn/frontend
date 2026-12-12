import type { Metadata } from 'next';
import PageContainer from '@/components/layout/page-container';
import { RingkasanHeaderActions } from '@/features/spklu/ringkasan/header-actions';
import { RingkasanPeriodProvider } from '@/features/spklu/ringkasan/period-context';
import { RingkasanView } from '@/features/spklu/ringkasan/ringkasan-view';

export const metadata: Metadata = {
  title: 'Ringkasan SPKLU Jawa Timur'
};

export default function RingkasanPage() {
  return (
    <RingkasanPeriodProvider>
      <PageContainer
        pageTitle='Ringkasan SPKLU Jawa Timur'
        pageDescription='Kondisi SPKLU saat ini dan di mana peluang terbesar bulan ini.'
        pageHeaderAction={<RingkasanHeaderActions />}
      >
        <RingkasanView />
      </PageContainer>
    </RingkasanPeriodProvider>
  );
}
