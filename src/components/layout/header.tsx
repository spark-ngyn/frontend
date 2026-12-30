'use client';

import { Icons } from '@/components/icons';
import { logout } from '@/features/auth/actions';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { provinceName, type SparkData } from '@/features/spklu/lib/dataset';
import { buildNotifications } from '@/features/spklu/lib/notifications';
import { useSpark } from '@/features/spklu/store';
import type { ProvinceId } from '@/features/spklu/types';
import { userQueries } from '@/features/user/api/queries';
import { cn } from '@/lib/utils';
import { useSuspenseQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';

export default function Header() {
  return (
    <header className='flex shrink-0 items-center gap-3 px-4 pt-5 md:px-8'>
      <SidebarTrigger className='text-text-secondary -ml-1 md:hidden' />
      <RegionSwitcher />
      <div className='flex-1' />
      <SearchBox />
      <NotificationBell />
      <UserMenu />
    </header>
  );
}

/* ---------------------------------------------------------------- Region */

function segment(active: boolean) {
  return cn(
    'rounded-lg px-2.5 py-1.5 text-xs leading-4 whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
    active
      ? 'bg-brand-blue-50 text-brand-blue-700 font-semibold'
      : 'text-text-secondary hover:bg-bg-subtle hover:text-text-primary'
  );
}

function RegionSwitcher() {
  const { data, area, level, setLevel, openArea } = useSpark();
  // Only provinces that have a UP3 with detail data
  const provinces = data.provinces.filter((p) => data.regions.some((r) => r.province === p.id));
  const unitsIn = (province: ProvinceId) => data.regions.filter((r) => r.province === province);

  return (
    <nav
      aria-label='Tingkat wilayah'
      className='bg-card border-border-default hidden items-center gap-0.5 rounded-xl border p-1 lg:flex'
    >
      <span className='text-brand-blue-600 pr-1.5 pl-2'>
        <Icons.locate className='size-4' />
      </span>
      <button
        type='button'
        className={segment(level === 'java')}
        aria-current={level === 'java' ? 'location' : undefined}
        onClick={() => setLevel('java')}
      >
        Pulau Jawa
      </button>
      <Icons.chevronRight className='text-text-muted size-3.5' />
      <DropdownMenu>
        <DropdownMenuTrigger
          className={cn(segment(level === 'province'), 'flex items-center gap-1')}
        >
          {provinceName(data, area.province)}
          <Icons.chevronDown className='size-3 opacity-60' />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='start' className='min-w-48'>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Provinsi</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={area.province}
              onValueChange={(id: ProvinceId) => openArea(unitsIn(id)[0].id, 'province')}
            >
              {provinces.map((p) => (
                <DropdownMenuRadioItem key={p.id} value={p.id}>
                  {p.name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <Icons.chevronRight className='text-text-muted size-3.5' />
      <DropdownMenu>
        <DropdownMenuTrigger className={cn(segment(level === 'unit'), 'flex items-center gap-1')}>
          {area.unit}
          <Icons.chevronDown className='size-3 opacity-60' />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='start' className='min-w-52'>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Unit layanan (UP3)</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={area.id} onValueChange={(id: string) => openArea(id)}>
              {unitsIn(area.province).map((r) => (
                <DropdownMenuRadioItem key={r.id} value={r.id}>
                  {r.unit}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}

/* ---------------------------------------------------------------- Search */

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  kind: 'kandidat' | 'spklu';
}

function buildSearchIndex({ candidates, stations }: SparkData): SearchResult[] {
  return [
    ...candidates
      .filter((c) => !c.existing)
      .map((c) => ({
        id: `c-${c.id}`,
        title: c.name,
        subtitle: `${c.district} · ${c.note}`,
        href: `/dashboard/peringkat/${c.id}`,
        kind: 'kandidat' as const
      })),
    ...stations.map((s) => ({
      id: `s-${s.id}`,
      title: `SPKLU ${s.name}`,
      subtitle: `${s.city} · ${s.machines} mesin, hingga ${s.maxKw} kW`,
      href: `/dashboard/peta?fokus=${s.id}`,
      kind: 'spklu' as const
    }))
  ];
}

function SearchBox() {
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const { data, ranked } = useSpark();
  const index = useMemo(() => buildSearchIndex(data), [data]);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      return index.filter((r) => `${r.title} ${r.subtitle}`.toLowerCase().includes(q)).slice(0, 7);
    }
    // Nothing typed yet: the current area's best candidates
    const best = ranked.map((c) => index.find((r) => r.id === `c-${c.id}`));
    return best.filter((r) => r !== undefined).slice(0, 5);
  }, [query, index, ranked]);

  // "/" focuses search from anywhere (no animation: keyboard actions stay instant)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key !== '/' || target.closest('input, textarea, [contenteditable]')) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (r: SearchResult) => {
    setOpen(false);
    setQuery('');
    inputRef.current?.blur();
    router.push(r.href);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const showList = open && results.length > 0;

  // Hidden from lg to xl: next to the region breadcrumb it would push the profile menu off-screen
  return (
    <div className='relative hidden w-[300px] md:block lg:hidden xl:block'>
      <label className='bg-card border-border-default focus-within:border-brand-blue-600 focus-within:ring-ring/20 flex items-center gap-2 rounded-[10px] border px-3 py-[9px] transition-[border-color,box-shadow] duration-150 focus-within:ring-3'>
        <Icons.search className='text-text-muted size-[18px] shrink-0' />
        <span className='sr-only'>Cari kawasan, jalan, atau SPKLU</span>
        <input
          ref={inputRef}
          role='combobox'
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showList ? `${listId}-${active}` : undefined}
          aria-autocomplete='list'
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          placeholder='Cari kawasan, jalan, atau SPKLU'
          className='text-text-primary placeholder:text-text-muted min-w-0 flex-1 bg-transparent text-sm leading-5 outline-none'
        />
        <kbd className='text-text-muted border-border-default hidden rounded border px-1.5 text-[11px] leading-4 lg:inline'>
          /
        </kbd>
      </label>
      <div
        id={listId}
        role='listbox'
        aria-label='Hasil pencarian'
        data-open={showList || undefined}
        className={cn(
          'bg-popover ring-foreground/10 absolute top-full right-0 left-0 z-50 mt-1.5 origin-top rounded-xl p-1.5 shadow-lg ring-1',
          'transition-[opacity,scale] duration-150 ease-(--ease-out)',
          showList ? 'scale-100 opacity-100' : 'pointer-events-none scale-[0.97] opacity-0'
        )}
      >
        {!query && (
          <div
            role='presentation'
            className='text-text-muted px-2.5 pt-1 pb-1.5 text-[11px] font-bold tracking-[0.06em] uppercase'
          >
            Disarankan
          </div>
        )}
        {results.map((r, i) => (
          <div
            key={r.id}
            id={`${listId}-${i}`}
            role='option'
            tabIndex={-1}
            aria-selected={i === active}
            // mousedown fires before the input's blur closes the list
            onMouseDown={(e) => {
              e.preventDefault();
              go(r);
            }}
            onMouseEnter={() => setActive(i)}
            className={cn(
              'flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2',
              i === active && 'bg-bg-subtle'
            )}
          >
            <span
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-lg',
                r.kind === 'kandidat'
                  ? 'bg-rec-invest-bg text-rec-invest-text'
                  : 'bg-brand-blue-50 text-brand-blue-600'
              )}
            >
              {r.kind === 'kandidat' ? (
                <Icons.pinBolt className='size-4' />
              ) : (
                <Icons.zap className='size-4' />
              )}
            </span>
            <span className='min-w-0'>
              <span className='text-text-primary block truncate text-sm font-semibold'>
                {r.title}
              </span>
              <span className='text-text-muted block truncate text-xs'>{r.subtitle}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Bell */

const TONE_DOT = {
  critical: 'bg-status-critical',
  warn: 'bg-status-warn',
  ok: 'bg-status-ok'
} as const;

const READ_KEY = 'spark_notifications_read';

const readStore = {
  subscribe: (onChange: () => void) => {
    window.addEventListener('storage', onChange);
    return () => window.removeEventListener('storage', onChange);
  },
  get: () => {
    try {
      return localStorage.getItem(READ_KEY) ?? '[]';
    } catch {
      return '[]'; // storage blocked: everything simply stays unread
    }
  },
  set: (ids: string[]) => {
    try {
      localStorage.setItem(READ_KEY, JSON.stringify(ids));
      // The browser only tells other tabs
      window.dispatchEvent(new Event('storage'));
    } catch {
      // Storage blocked: not remembered
    }
  }
};

/** Ids of notifications already read, remembered on this device. */
function useReadNotifications() {
  const stored = useSyncExternalStore(readStore.subscribe, readStore.get, () => '[]');
  return useMemo(() => {
    try {
      const ids: unknown = JSON.parse(stored);
      return Array.isArray(ids) ? ids.map(String) : [];
    } catch {
      return [];
    }
  }, [stored]);
}

function NotificationBell() {
  const { data, openArea } = useSpark();
  const notifications = useMemo(() => buildNotifications(data), [data]);
  const read = useReadNotifications();
  const unread = notifications.filter((n) => !read.includes(n.id)).length;

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant='outline'
            size='icon-lg'
            aria-label={unread ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'}
            className='bg-card border-border-default text-text-primary relative size-10 rounded-[10px]'
          />
        }
      >
        <Icons.bell className='size-[18px]' />
        {unread > 0 && (
          <span className='bg-status-critical ring-card absolute top-1.5 right-2 size-2 rounded-full ring-2' />
        )}
      </PopoverTrigger>
      <PopoverContent align='end' sideOffset={8} className='w-80 gap-0 p-0'>
        <div className='flex items-center justify-between border-b px-4 py-3'>
          <p className='text-text-primary text-sm font-bold'>Notifikasi</p>
          <button
            type='button'
            className='text-brand-blue-600 text-xs font-semibold hover:underline disabled:opacity-40 disabled:no-underline'
            disabled={unread === 0}
            onClick={() => readStore.set(notifications.map((n) => n.id))}
          >
            Tandai semua dibaca
          </button>
        </div>
        <ul className='flex max-h-96 flex-col overflow-y-auto p-1.5'>
          {notifications.length === 0 && (
            <li className='text-text-muted px-2.5 py-3 text-sm'>Semua penyulang masih aman.</li>
          )}
          {notifications.map((n) => {
            const isRead = read.includes(n.id);
            return (
              <li key={n.id}>
                <Link
                  href={n.href}
                  aria-label={n.title}
                  onClick={() => {
                    readStore.set(
                      notifications
                        .map((o) => o.id)
                        .filter((id) => id === n.id || read.includes(id))
                    );
                    openArea(n.region);
                  }}
                  className='hover:bg-bg-subtle flex gap-3 rounded-lg px-2.5 py-2.5 transition-colors duration-150'
                >
                  <span
                    className={cn(
                      'mt-1.5 size-2 shrink-0 rounded-full transition-opacity duration-200',
                      TONE_DOT[n.tone],
                      isRead && 'opacity-25'
                    )}
                  />
                  <span className='min-w-0'>
                    <span
                      className={cn(
                        'text-text-primary block text-sm',
                        isRead ? 'font-medium' : 'font-semibold'
                      )}
                    >
                      {n.title}
                    </span>
                    <span className='text-text-secondary block text-xs leading-4'>{n.body}</span>
                    <span className='text-text-muted mt-1 block text-[11px]'>{n.time}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

/* ---------------------------------------------------------------- User */

/** "Tim Perencana" → "TP" */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');

function UserMenu() {
  const router = useRouter();
  const { data: me } = useSuspenseQuery(userQueries.me());
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === 'dark';
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className='hover:bg-card focus-visible:ring-ring/50 flex items-center gap-2.5 rounded-xl py-1 pr-2 pl-1 text-left transition-colors duration-150 outline-none focus-visible:ring-2'>
        <span className='bg-brand-teal-100 text-brand-teal-600 flex size-8 items-center justify-center rounded-full text-xs font-semibold'>
          {initials(me.name)}
        </span>
        <span className='hidden flex-col text-xs leading-4 xl:flex'>
          <span className='text-text-primary font-semibold'>{me.name}</span>
          <span className='text-text-muted'>{me.nip ? `NIP ${me.nip}` : me.email}</span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-56'>
        <DropdownMenuGroup>
          <DropdownMenuLabel className='truncate'>{me.email}</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => router.push('/dashboard/settings/profile')}>
            <Icons.user />
            Profil
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push('/dashboard/settings')}>
            <Icons.settings />
            Pengaturan
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuItem onClick={() => setTheme(dark ? 'light' : 'dark')}>
          {dark ? <Icons.sun /> : <Icons.moon />}
          {dark ? 'Tema terang' : 'Tema gelap'}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => void logout()}>
          <Icons.logout />
          Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
