import PageContainer from '@/components/layout/page-container';
import { DownloadLoadButton } from '@/features/spklu/jaringan/download-load-button';
import { JaringanView } from '@/features/spklu/jaringan/jaringan-view';

export const metadata = {
  title: 'Jaringan & beban penyulang · SPARK Engine'
};

export default function JaringanPage() {
  return (
    <PageContainer
      pageTitle='Jaringan listrik & beban penyulang'
      pageDescription='Seberapa penuh jaringan di tiap kawasan? Makin penuh, makin sulit menambah SPKLU tanpa perluasan.'
      pageHeaderAction={<DownloadLoadButton />}
    >
      <JaringanView />
    </PageContainer>
  );
}
