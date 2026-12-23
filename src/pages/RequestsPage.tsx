import {useCallback, useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {Inbox, Send} from 'lucide-react';
import {EmptyState} from '../components/EmptyState';
import {ErrorMessage} from '../components/ErrorMessage';
import {LoadingSpinner} from '../components/LoadingSpinner';
import {RequestCard} from '../components/RequestCard';
import {useAuth} from '../context/AuthContext';
import {fetchUserRequests, updateRequestStatus} from '../services/requestService';
import type {ExchangeRequest, RequestStatus} from '../types/marketplace';

export function RequestsPage() {
  const {user} = useAuth();
  const [tab, setTab] = useState<'incoming' | 'outgoing'>('incoming');
  const [incoming, setIncoming] = useState<ExchangeRequest[]>([]);
  const [outgoing, setOutgoing] = useState<ExchangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchUserRequests(user.uid);
      setIncoming(res.incoming);
      setOutgoing(res.outgoing);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load requests.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleStatusUpdate = async (
    requestId: string,
    status: Extract<RequestStatus, 'accepted' | 'rejected' | 'cancelled'>,
  ) => {
    setBusyId(requestId);
    setError(null);
    try {
      await updateRequestStatus(requestId, status);
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update request status.');
    } finally {
      setBusyId(null);
    }
  };

  const activeList = tab === 'incoming' ? incoming : outgoing;

  return (
    <div className="mx-auto max-w-5xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div>
        <p className="font-mono text-label uppercase text-cyan-glow">Campus Coordination</p>
        <h1 className="mt-2 font-display text-display text-white uppercase">Requests</h1>
        <p className="mt-2 text-body text-regolith/70">
          Review buy, exchange, and borrow requests. Accepting an incoming request automatically
          updates the item’s availability.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setTab('incoming')}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 font-mono text-label uppercase transition ${
            tab === 'incoming'
              ? 'bg-cyan-glow text-void font-medium'
              : 'bg-white/[0.04] text-regolith ring-1 ring-white/15 hover:bg-white/[0.08]'
          }`}
        >
          <Inbox className="size-4" />
          Incoming ({incoming.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('outgoing')}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 font-mono text-label uppercase transition ${
            tab === 'outgoing'
              ? 'bg-cyan-glow text-void font-medium'
              : 'bg-white/[0.04] text-regolith ring-1 ring-white/15 hover:bg-white/[0.08]'
          }`}
        >
          <Send className="size-4" />
          Outgoing ({outgoing.length})
        </button>
      </div>

      {error && (
        <div className="mt-6">
          <ErrorMessage message={error} onRetry={loadRequests} />
        </div>
      )}

      <div className="mt-8 space-y-4">
        {loading ? (
          <LoadingSpinner label="Loading campus requests..." />
        ) : activeList.length === 0 ? (
          <EmptyState
            title={tab === 'incoming' ? 'No incoming requests' : 'No outgoing requests'}
            description={
              tab === 'incoming'
                ? 'When students ask to buy, exchange, or borrow your items, their requests appear here.'
                : 'Browse campus items and send a request to buy, swap, or borrow.'
            }
            action={
              <Link
                to="/explore"
                className="rounded-xl bg-cyan-glow px-5 py-2.5 font-mono text-label font-medium uppercase text-void"
              >
                Explore Items
              </Link>
            }
          />
        ) : (
          activeList.map((req) => (
            <RequestCard
              key={req.id}
              request={req}
              perspective={tab}
              busy={busyId === req.id}
              onUpdateStatus={handleStatusUpdate}
            />
          ))
        )}
      </div>
    </div>
  );
}
