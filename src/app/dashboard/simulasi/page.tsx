import type { Metadata } from 'next';
import PageContainer from '@/components/layout/page-container';
import { SimulasiHeaderActions } from '@/features/spklu/simulasi/header-actions';
import { SimulasiProvider } from '@/features/spklu/simulasi/simulasi-context';
import { SimulasiView } from '@/features/spklu/simulasi/simulasi-view';

export const metadata: Metadata = {
  title: 'Simulasi lokasi SPKLU'
};

export default async function SimulasiPage({
  searchParams
}: {
  searchParams: Promise<{ kandidat?: string | string[] }>;
}) {
  const { kandidat } = await searchParams;
  const candidateId = Array.isArray(kandidat) ? kandidat[0] : kandidat;
  return (
    // Remount on a new ?kandidat= so the simulation starts from that site's plan
    <SimulasiProvider key={candidateId ?? 'default'} candidateId={candidateId}>
      <PageContainer
        pageTitle='Simulasi lokasi SPKLU'
        pageDescription='Seret SPKLU ke peta. Skor, beban jaringan, dan balik modal langsung dihitung ulang.'
        pageHeaderAction={<SimulasiHeaderActions />}
      >
        <SimulasiView />
      </PageContainer>
    </SimulasiProvider>
  );
}
