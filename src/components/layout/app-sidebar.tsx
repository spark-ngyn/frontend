'use client';

import { Icons } from '@/components/icons';
import { LoadingButton } from '@/components/ui/loading-button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar
} from '@/components/ui/sidebar';
import { navGroups } from '@/config/nav-config';
import { useSpark } from '@/features/spklu/store';
import { useFilteredNavGroups } from '@/hooks/use-nav';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// SPARK sidebar (Figma "Item Navigasi"): 44px rows, 10px radius, blue-50 pill when active.
// Collapsed it becomes the 72px "mode fokus" rail with tooltips.
const itemClass = cn(
  'text-text-secondary h-11 gap-3 rounded-[10px] px-3 text-sm leading-5 transition-colors duration-150',
  'hover:bg-bg-subtle hover:text-text-primary',
  'data-active:bg-brand-blue-50 data-active:text-brand-blue-700 data-active:font-semibold data-active:hover:bg-brand-blue-50',
  '[&_svg]:size-5! [&_svg]:text-current',
  'group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!',
  // Rail shows icons only; sr-only (not hidden) keeps each button's accessible name
  'group-data-[collapsible=icon]:[&>span]:sr-only'
);

export default function AppSidebar() {
  const pathname = usePathname();
  const groups = useFilteredNavGroups(navGroups);

  return (
    <Sidebar collapsible='icon' className='border-border-default'>
      <SidebarHeader className='px-4 pt-5 pb-1 group-data-[collapsible=icon]:px-4'>
        <Link
          href='/dashboard/ringkasan'
          className='flex items-center gap-2.5 rounded-xl px-2 pt-1 pb-4 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0'
        >
          <span className='bg-brand-blue-600 flex size-9 shrink-0 items-center justify-center rounded-[10px] text-white'>
            <Icons.zap className='size-5' />
          </span>
          <span className='flex min-w-0 flex-col group-data-[collapsible=icon]:hidden'>
            <span className='text-text-primary text-base leading-[22px] font-bold tracking-[-0.005em]'>
              SPARK Engine
            </span>
            <span className='text-text-muted truncate text-xs leading-4'>
              PLN UP3 Surabaya Barat
            </span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className='overflow-x-hidden px-4 group-data-[collapsible=icon]:px-4'>
        {groups.map((group) => (
          <SidebarGroup key={group.label} className='p-0'>
            <SidebarGroupLabel className='text-text-muted h-auto px-0 pb-1 text-[11px] leading-[14px] font-bold tracking-[0.06em] uppercase group-data-[collapsible=icon]:pointer-events-none'>
              {group.label}
            </SidebarGroupLabel>
            <SidebarMenu className='gap-1'>
              {group.items.map((item) => {
                const Icon = item.icon ? Icons[item.icon] : Icons.logo;
                const active = pathname === item.url || pathname.startsWith(`${item.url}/`);
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      render={
                        <Link
                          href={item.url}
                          aria-label={item.title}
                          aria-current={active ? 'page' : undefined}
                        />
                      }
                      tooltip={item.title}
                      isActive={active}
                      className={itemClass}
                    >
                      <Icon stroke={active ? 2 : 1.75} />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className='gap-1 px-4 pb-5 group-data-[collapsible=icon]:px-4'>
        <DataStatus />
        <SidebarMenu className='gap-1'>
          <SidebarMenuItem>
            <HelpDialog />
          </SidebarMenuItem>
          <SidebarMenuItem>
            <CollapseButton />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

function DataStatus() {
  const { dataDate, refreshing, refreshData } = useSpark();
  const { state, isMobile } = useSidebar();

  if (state === 'collapsed' && !isMobile) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip={`Data per ${dataDate} · klik untuk perbarui`}
            className={itemClass}
            onClick={() => void refreshData()}
            disabled={refreshing}
          >
            {refreshing ? <Icons.spinner className='animate-spin' /> : <Icons.calendar />}
            <span>Perbarui data</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  return (
    <div className='bg-bg-subtle border-border-default mb-1 flex flex-col gap-2.5 rounded-xl border p-3.5'>
      <div className='text-text-primary flex items-center gap-2 text-xs leading-4 font-semibold'>
        <Icons.calendar className='text-brand-blue-600 size-4' />
        <span aria-live='polite'>Data per {dataDate}</span>
      </div>
      <p className='text-text-secondary text-xs leading-4'>
        Diperbarui tiap bulan. Pembaruan berikutnya 31 Des 2026.
      </p>
      <LoadingButton
        variant='outline'
        className='border-border-strong bg-card text-text-primary h-9 w-full rounded-lg text-sm font-semibold'
        onClick={() => void refreshData()}
        loading={refreshing}
        loadingLabel='Memperbarui data…'
      >
        Perbarui data
        <Icons.upload className='size-4' />
      </LoadingButton>
    </div>
  );
}

function CollapseButton() {
  const { state, toggleSidebar, isMobile } = useSidebar();
  const collapsed = state === 'collapsed' && !isMobile;
  return (
    <SidebarMenuButton
      tooltip='Buka menu (Ctrl+B)'
      className={itemClass}
      onClick={toggleSidebar}
      aria-expanded={!collapsed}
    >
      {collapsed ? <Icons.panelLeftOpen /> : <Icons.panelLeftClose />}
      <span>{collapsed ? 'Buka menu' : 'Ciutkan menu'}</span>
    </SidebarMenuButton>
  );
}

const GUIDE = [
  {
    icon: Icons.dashboard,
    title: 'Ringkasan',
    body: 'Kondisi SPKLU se-Jawa Timur dan lima wilayah dengan peluang terbesar.'
  },
  {
    icon: Icons.map,
    title: 'Peta Potensi',
    body: 'Seret peta, nyalakan lapisan, lalu klik titik kandidat untuk alasannya.'
  },
  {
    icon: Icons.ranking,
    title: 'Peringkat Lokasi',
    body: 'Atur bobot penilaian; urutan kandidat langsung berubah.'
  },
  {
    icon: Icons.zap,
    title: 'Jaringan Listrik',
    body: 'Beban tiap penyulang. Di atas 80% artinya perlu perluasan dulu.'
  },
  {
    icon: Icons.pinPlus,
    title: 'Simulasi Lokasi',
    body: 'Seret kartu SPKLU ke peta. Skor dan balik modal dihitung ulang.'
  }
];

function HelpDialog() {
  return (
    <Dialog>
      <DialogTrigger
        render={<SidebarMenuButton tooltip='Bantuan & panduan' className={itemClass} />}
      >
        <Icons.help />
        <span>Bantuan &amp; panduan</span>
      </DialogTrigger>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Cara memakai SPARK Engine</DialogTitle>
          <DialogDescription>
            Angka pasti selalu dari data. Gambar stasiun hanya ilustrasi suasana.
          </DialogDescription>
        </DialogHeader>
        <ul className='flex flex-col gap-3'>
          {GUIDE.map(({ icon: Icon, title, body }) => (
            <li key={title} className='flex gap-3'>
              <span className='bg-brand-blue-50 text-brand-blue-600 flex size-8 shrink-0 items-center justify-center rounded-lg'>
                <Icon className='size-4' />
              </span>
              <div>
                <p className='text-text-primary text-sm font-semibold'>{title}</p>
                <p className='text-text-secondary text-xs leading-4'>{body}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className='text-text-muted text-xs'>
          Pintasan: <kbd className='font-semibold'>Ctrl+K</kbd> cari menu,{' '}
          <kbd className='font-semibold'>Ctrl+B</kbd> ciutkan menu,{' '}
          <kbd className='font-semibold'>/</kbd> cari lokasi.
        </p>
      </DialogContent>
    </Dialog>
  );
}
