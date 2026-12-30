import type { NavGroup } from '@/types';

/** Pages in the sidebar and the Ctrl+K menu. */
export const navGroups: NavGroup[] = [
  {
    label: 'Menu utama',
    items: [
      {
        title: 'Ringkasan',
        url: '/dashboard/ringkasan',
        icon: 'dashboard',
        shortcut: ['g', 'r']
      },
      {
        title: 'Peta Potensi',
        url: '/dashboard/peta',
        icon: 'map',
        shortcut: ['g', 'p']
      },
      {
        title: 'Peringkat Lokasi',
        url: '/dashboard/peringkat',
        icon: 'ranking',
        shortcut: ['g', 'k']
      },
      {
        title: 'Jaringan Listrik',
        url: '/dashboard/jaringan',
        icon: 'zap',
        shortcut: ['g', 'j']
      },
      {
        title: 'Simulasi Lokasi',
        url: '/dashboard/simulasi',
        icon: 'pinPlus',
        shortcut: ['g', 's']
      }
    ]
  }
];
