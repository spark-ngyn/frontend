import { Geist_Mono, Plus_Jakarta_Sans } from 'next/font/google';

import { cn } from '@/lib/utils';

// SPARK type scale uses Plus Jakarta Sans (Figma "00 · Foundations").
// The variable lives on <html> so [data-theme] tokens on the same element can read it.
const fontSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta'
});

const fontMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono'
});

export const fontVariables = cn(fontSans.variable, fontMono.variable);
