import type { Metadata } from 'next';
import PageContainer from '@/components/layout/page-container';
import { getScenarios } from '@/features/spklu/api/data';
import { spkluQueries } from '@/features/spklu/api/queries';
import { SimulasiHeaderActions } from '@/features/spklu/simulasi/header-actions';
import { SimulasiProvider } from '@/features/spklu/simulasi/simulasi-context';
import { SimulasiView } from '@/features/spklu/simulasi/simulasi-view';
import { orLogin } from '@/lib/backend';
import { getQueryClient } from '@/lib/query-client';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';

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

  const queryClient = getQueryClient();
  await orLogin(queryClient.query({ ...spkluQueries.scenarios(), queryFn: getScenarios }));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {/* Remount on a new ?kandidat= so the simulation starts from that site's plan */}
      <SimulasiProvider key={candidateId ?? 'default'} candidateId={candidateId}>
        <PageContainer
          pageTitle='Simulasi lokasi SPKLU'
          pageDescription='Seret SPKLU ke peta. Skor, beban jaringan, dan balik modal langsung dihitung ulang.'
          pageHeaderAction={<SimulasiHeaderActions />}
        >
          <SimulasiView />
        </PageContainer>
      </SimulasiProvider>
    </HydrationBoundary>
  );
}
