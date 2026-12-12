import { getCandidate } from '@/features/spklu/data/candidates';
import { DetailView } from '@/features/spklu/peringkat/detail/detail-view';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const candidate = getCandidate(id);
  if (!candidate) return { title: 'Lokasi tidak ditemukan' };
  return {
    title: `${candidate.name} · Detail Lokasi`,
    description: `${candidate.address}. Skor, saran mesin, balik modal dan kesiapan jaringan.`
  };
}

export default async function DetailLokasiPage({ params }: PageProps) {
  const { id } = await params;
  if (!getCandidate(id)) notFound();
  return <DetailView id={id} />;
}
