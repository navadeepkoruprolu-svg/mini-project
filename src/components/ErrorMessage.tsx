import {AlertTriangle} from 'lucide-react';

interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({title = 'Something went wrong', message, onRetry}: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-rose-400/30 bg-rose-950/25 px-5 py-4 text-rose-100 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-rose-400" />
        <div>
          <p className="font-mono text-label uppercase text-rose-300">{title}</p>
          <p className="mt-1 text-sm text-rose-100/90">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="self-start rounded-md bg-rose-500/20 px-3.5 py-2 font-mono text-label uppercase text-rose-200 ring-1 ring-rose-400/40 transition hover:bg-rose-500/30 sm:self-center"
        >
          Try again
        </button>
      )}
    </div>
  );
}
