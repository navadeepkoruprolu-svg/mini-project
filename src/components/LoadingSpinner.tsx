import {Loader2} from 'lucide-react';

interface LoadingSpinnerProps {
  label?: string;
  className?: string;
}

export function LoadingSpinner({label = 'Loading campus data...', className = ''}: LoadingSpinnerProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 py-12 ${className}`} role="status">
      <Loader2 className="size-7 animate-spin text-cyan-glow motion-reduce:animate-none" />
      <p className="font-mono text-label uppercase text-regolith/70">{label}</p>
    </div>
  );
}
