import { NavGroup } from '@/types';

/**
 * Navigation configuration with RBAC support
 *
 * This configuration is used for both the sidebar navigation and Cmd+K bar.
 * Items are organized into groups, each rendered with a SidebarGroupLabel.
 *
 * RBAC Access Control:
 * Each navigation item can have an `access` property that controls visibility
 * based on permissions, plans, features, roles, and organization context.
 *
 * Examples:
 *
 * 1. Require organization:
 *    access: { requireOrg: true }
 *
 * 2. Require specific permission:
 *    access: { requireOrg: true, permission: 'org:teams:manage' }
 *
 * 3. Require specific plan:
 *    access: { plan: 'pro' }
 *
 * 4. Require specific feature:
 *    access: { feature: 'premium_access' }
 *
 * 5. Require specific role:
 *    access: { role: 'admin' }
 *
 * 6. Multiple conditions (all must be true):
 *    access: { requireOrg: true, permission: 'org:teams:manage', plan: 'pro' }
 *
 * Note: The `visible` function is deprecated but still supported for backward compatibility.
 * Use the `access` property for new items.
 */
export const navGroups: NavGroup[] = [
  {
    label: 'Menu utama',
    items: [
      {
        title: 'Ringkasan',
        url: '/dashboard/ringkasan',
        icon: 'dashboard',
        shortcut: ['g', 'r'],
        items: []
      },
      {
        title: 'Peta Potensi',
        url: '/dashboard/peta',
        icon: 'map',
        shortcut: ['g', 'p'],
        items: []
      },
      {
        title: 'Peringkat Lokasi',
        url: '/dashboard/peringkat',
        icon: 'ranking',
        shortcut: ['g', 'k'],
        items: []
      },
      {
        title: 'Jaringan Listrik',
        url: '/dashboard/jaringan',
        icon: 'zap',
        shortcut: ['g', 'j'],
        items: []
      },
      {
        title: 'Simulasi Lokasi',
        url: '/dashboard/simulasi',
        icon: 'pinPlus',
        shortcut: ['g', 's'],
        items: []
      }
    ]
  }
];
