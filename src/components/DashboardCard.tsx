import type {ReactNode} from 'react';

interface DashboardCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: ReactNode;
  accent?: 'cyan' | 'violet' | 'emerald' | 'amber';
}

const ACCENT_MAP = {
  cyan: 'text-cyan-glow bg-cyan-glow/10 ring-cyan-glow/25',
  violet: 'text-violet-glow bg-violet-glow/10 ring-violet-glow/25',
  emerald: 'text-emerald-400 bg-emerald-400/10 ring-emerald-400/25',
  amber: 'text-amber-300 bg-amber-300/10 ring-amber-300/25',
};

export function DashboardCard({label, value, hint, icon, accent = 'cyan'}: DashboardCardProps) {
  return (
    <div className="glass-card rounded-xl p-5 transition hover:border-white/20">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-label uppercase text-regolith/60">{label}</span>
        <span className={`flex size-9 items-center justify-center rounded-lg ring-1 ${ACCENT_MAP[accent]}`}>
          {icon}
        </span>
      </div>
      <p className="mt-4 font-display text-3xl text-white tabular-nums">{value}</p>
      {hint && <p className="mt-1.5 text-xs text-regolith/60">{hint}</p>}
    </div>
  );
}
