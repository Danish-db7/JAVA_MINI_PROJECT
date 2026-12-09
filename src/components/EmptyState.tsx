import { CalendarX2 } from 'lucide-react';

export function EmptyState({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-app">
        <CalendarX2 size={28} strokeWidth={1.5} className="text-muted" />
      </div>
      <p className="mt-4 text-[16px] font-semibold text-ink">{title}</p>
      {subtitle && <p className="mt-1 text-[14px] text-muted">{subtitle}</p>}
    </div>
  );
}
