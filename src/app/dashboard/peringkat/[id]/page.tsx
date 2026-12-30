import { getDataset } from '@/features/spklu/api/data';
import { DetailView } from '@/features/spklu/peringkat/detail/detail-view';
import { orLogin } from '@/lib/backend';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{ id: string }>;
}

async function findCandidate({ params }: PageProps) {
  const { id } = await params;
  const { candidates } = await orLogin(getDataset());
  return candidates.find((c) => c.id === id);
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const candidate = await findCandidate(props);
  if (!candidate) return { title: 'Lokasi tidak ditemukan' };
  return {
    title: `${candidate.name} · Detail Lokasi`,
    description: `${candidate.address}. Skor, saran mesin, balik modal dan kesiapan jaringan.`
  };
}

export default async function DetailLokasiPage(props: PageProps) {
  const candidate = await findCandidate(props);
  if (!candidate) notFound();
  return <DetailView id={candidate.id} />;
}
