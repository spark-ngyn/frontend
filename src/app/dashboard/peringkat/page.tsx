import { PeringkatView } from '@/features/spklu/peringkat/peringkat-view';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Peringkat Lokasi',
  description: 'Peringkat lokasi kandidat SPKLU dan matriks peluang'
};

// The header lives in PeringkatView (PageContainer props) because its counts follow the
// scoring weights, which are client state.
export default function PeringkatPage() {
  return <PeringkatView />;
}
