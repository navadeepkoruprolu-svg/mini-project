import type {ReactNode} from 'react';
import {PackageSearch} from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({title, description, action, icon}: EmptyStateProps) {
  return (
    <div className="glass-card flex flex-col items-center justify-center rounded-xl px-6 py-14 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-electric/10 text-cyan-glow ring-1 ring-cyan-glow/25">
        {icon ?? <PackageSearch className="size-6" />}
      </div>
      <h3 className="font-display text-lg tracking-wider text-white uppercase">{title}</h3>
      <p className="mt-2 max-w-md text-body text-regolith/70">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
