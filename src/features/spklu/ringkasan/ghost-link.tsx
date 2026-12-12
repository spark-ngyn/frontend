import Link from 'next/link';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

/** The design's "Ghost" Tombol as a navigation link: blue label + arrow that nudges on hover. */
export function GhostLink({ className, children, ...props }: React.ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        'group/ghost text-brand-blue-700 hover:bg-brand-blue-50 focus-visible:ring-ring/50 inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3.5 text-sm leading-5 font-semibold whitespace-nowrap outline-none transition-colors duration-150 focus-visible:ring-3',
        className
      )}
      {...props}
    >
      {children}
      <Icons.arrowRight className='size-4 transition-transform duration-200 ease-(--ease-out) group-hover/ghost:translate-x-0.5' />
    </Link>
  );
}
