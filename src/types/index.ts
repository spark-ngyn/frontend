import type { Icons } from '@/components/icons';

export interface NavItem {
  title: string;
  url: string;
  icon: keyof typeof Icons;
  /** Two keys pressed in a row, e.g. g then r. */
  shortcut: [string, string];
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}
