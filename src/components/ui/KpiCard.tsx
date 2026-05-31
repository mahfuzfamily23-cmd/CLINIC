import { LucideIcon } from 'lucide-react';

export function KpiCard({ title, value, hint, icon: Icon, tone = 'teal' }: { title: string; value: string | number; hint?: string; icon: LucideIcon; tone?: 'teal' | 'sky' | 'rose' | 'amber' | 'slate' }) {
  const tones = {
    teal: 'bg-clinic-teal/15 text-clinic-teal',
    sky: 'bg-sky-500/15 text-sky-600 dark:text-sky-200',
    rose: 'bg-rose-500/15 text-rose-600 dark:text-rose-200',
    amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-200',
    slate: 'bg-slate-500/15 text-slate-600 dark:text-slate-200',
  };

  return (
    <div className="panel">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-slate-500 dark:text-slate-300">{title}</p>
          <p className="mt-3 text-3xl font-extrabold text-slate-950 dark:text-white">{value}</p>
          {hint && <p className="mt-2 text-xs text-slate-500 dark:text-slate-300">{hint}</p>}
        </div>
        <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${tones[tone]}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}
