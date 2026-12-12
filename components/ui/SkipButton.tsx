import { site } from '@/data/site';

/**
 * 3D ugsraltiin tuuhiig algasaad aguulga ruu shuud oruulna: engiin anchor holboos tul JS shaardlagagui.
 */
export function SkipButton({ href }: { href: string }) {
  return (
    <a
      href={href}
      className="type-small inline-flex h-12 items-center border border-ink bg-paper px-4 text-ink transition-colors hover:bg-ink hover:text-paper"
    >
      {site.labels.skip}
    </a>
  );
}
