import KBar from '@/components/kbar';
import AppSidebar from '@/components/layout/app-sidebar';
import Header from '@/components/layout/header';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { getDataset, getWeights } from '@/features/spklu/api/data';
import { spkluQueries } from '@/features/spklu/api/queries';
import { SparkProvider } from '@/features/spklu/store';
import { getMe } from '@/features/user/api/data';
import { userQueries } from '@/features/user/api/queries';
import { orLogin } from '@/lib/backend';
import { getQueryClient } from '@/lib/query-client';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { cookies } from 'next/headers';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'SPARK Engine: perencanaan SPKLU PLN',
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Sidebar state persists in a cookie; the design opens expanded by default
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get('sidebar_state')?.value !== 'false';

  // Awaited, not streamed: every screen and the header need these to draw anything
  const queryClient = getQueryClient();
  await orLogin(
    Promise.all([
      queryClient.query({ ...spkluQueries.dataset(), queryFn: getDataset }),
      queryClient.query({ ...spkluQueries.weights(), queryFn: getWeights }),
      queryClient.query({ ...userQueries.me(), queryFn: getMe })
    ])
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <KBar>
        <SparkProvider>
          {/* 248px sidebar, 72px "mode fokus" rail (Figma 02b) */}
          <SidebarProvider
            defaultOpen={defaultOpen}
            className='h-dvh'
            style={
              { '--sidebar-width': '15.5rem', '--sidebar-width-icon': '4.5rem' } as CSSProperties
            }
          >
            <a
              href='#main-content'
              className='bg-background ring-ring sr-only rounded-md px-3 py-2 text-sm font-medium shadow focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:z-50 focus:ring-2'
            >
              Langsung ke konten
            </a>
            <AppSidebar />
            <SidebarInset
              id='main-content'
              tabIndex={-1}
              className='bg-background min-h-0 min-w-0 overflow-hidden outline-none'
            >
              <div
                data-slot='page-scroller'
                className='flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto'
              >
                <Header />
                {children}
              </div>
            </SidebarInset>
          </SidebarProvider>
        </SparkProvider>
      </KBar>
    </HydrationBoundary>
  );
}
