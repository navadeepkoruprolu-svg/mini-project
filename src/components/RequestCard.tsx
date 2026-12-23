import {Link} from 'react-router-dom';
import {Check, Clock, ExternalLink, X} from 'lucide-react';
import type {ExchangeRequest, RequestStatus} from '../types/marketplace';

interface RequestCardProps {
  request: ExchangeRequest;
  perspective: 'incoming' | 'outgoing';
  busy?: boolean;
  onUpdateStatus: (requestId: string, status: Extract<RequestStatus, 'accepted' | 'rejected' | 'cancelled'>) => void;
}

const STATUS_BADGE: Record<RequestStatus, string> = {
  pending: 'bg-amber-400/15 text-amber-200 ring-amber-400/35',
  accepted: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/35',
  rejected: 'bg-rose-400/15 text-rose-300 ring-rose-400/35',
  cancelled: 'bg-white/10 text-regolith/70 ring-white/20',
};

export function RequestCard({request, perspective, busy = false, onUpdateStatus}: RequestCardProps) {
  const thumb = request.item?.images?.[0]?.image_url || '/items/textbook.svg';
  const counterparty = perspective === 'incoming' ? request.requester : request.owner;

  return (
    <article className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
      <div className="flex items-start gap-4">
        <img
          src={thumb}
          alt={request.item?.title || 'Item'}
          className="size-16 shrink-0 rounded-xl bg-void-2 object-cover ring-1 ring-white/10"
        />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md px-2 py-0.5 font-mono text-[0.625rem] uppercase ring-1 ${STATUS_BADGE[request.status]}`}
            >
              {request.status}
            </span>
            <span className="font-mono text-[0.625rem] uppercase text-cyan-glow">
              {request.request_type}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[0.625rem] text-regolith/50">
              <Clock className="size-3" />
              {new Date(request.created_at).toLocaleDateString()}
            </span>
          </div>

          <Link
            to={`/items/${request.item_id}`}
            className="mt-1.5 inline-flex items-center gap-1.5 font-display text-sm tracking-wide text-white uppercase hover:text-cyan-glow"
          >
            {request.item?.title || 'Campus Item'}
            <ExternalLink className="size-3.5" />
          </Link>

          <p className="mt-1 text-xs text-regolith/65">
            {perspective === 'incoming' ? 'Requested by ' : 'Owner: '}
            <span className="text-white">{counterparty?.full_name || 'Campus Student'}</span>
            {counterparty?.department ? ` · ${counterparty.department}` : ''}
          </p>

          {request.message && (
            <p className="mt-2 rounded-lg bg-white/[0.03] px-3 py-2 text-xs leading-relaxed text-regolith/80 ring-1 ring-white/5">
              “{request.message}”
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {perspective === 'incoming' && request.status === 'pending' && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => onUpdateStatus(request.id, 'accepted')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3.5 py-2 font-mono text-label font-medium uppercase text-void transition hover:bg-emerald-300 disabled:opacity-50"
            >
              <Check className="size-3.5" />
              Accept
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onUpdateStatus(request.id, 'rejected')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/15 px-3.5 py-2 font-mono text-label uppercase text-rose-200 ring-1 ring-rose-400/35 transition hover:bg-rose-500/25 disabled:opacity-50"
            >
              <X className="size-3.5" />
              Reject
            </button>
          </>
        )}

        {perspective === 'outgoing' && request.status === 'pending' && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onUpdateStatus(request.id, 'cancelled')}
            className="rounded-lg px-3.5 py-2 font-mono text-label uppercase text-regolith/75 ring-1 ring-white/15 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
          >
            Cancel Request
          </button>
        )}
      </div>
    </article>
  );
}
