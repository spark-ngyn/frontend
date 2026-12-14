import PageContainer from '@/components/layout/page-container';
import { PetaActions } from '@/features/spklu/peta/peta-actions';
import { PetaProvider } from '@/features/spklu/peta/peta-context';
import { PetaView } from '@/features/spklu/peta/peta-view';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Peta potensi SPKLU'
};

interface PageProps {
  searchParams: Promise<{ fokus?: string | string[] }>;
}

export default async function PetaPage({ searchParams }: PageProps) {
  const { fokus } = await searchParams;
  return (
    <PetaProvider>
      <PageContainer
        pageTitle='Peta potensi SPKLU'
        pageDescription='Di mana banyak mobil listrik, tapi belum ada SPKLU di dekatnya? Perkecil peta untuk melihat SPKLU se-Jawa.'
        pageHeaderAction={<PetaActions />}
      >
        <PetaView fokus={typeof fokus === 'string' ? fokus : undefined} />
      </PageContainer>
    </PetaProvider>
  );
}
