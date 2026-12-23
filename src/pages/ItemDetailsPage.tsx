import {useEffect, useState, type FormEvent} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  GraduationCap,
  Repeat,
  Send,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import {ErrorMessage} from '../components/ErrorMessage';
import {LoadingSpinner} from '../components/LoadingSpinner';
import {useAuth} from '../context/AuthContext';
import {fetchItemById} from '../services/itemService';
import {createExchangeRequest} from '../services/requestService';
import type {MarketplaceItem, RequestType} from '../types/marketplace';

export function ItemDetailsPage() {
  const {id} = useParams<{id: string}>();
  const navigate = useNavigate();
  const {user, profile, isConfigured} = useAuth();

  const [item, setItem] = useState<MarketplaceItem | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError(null);

    fetchItemById(id)
      .then((res) => {
        if (!active) return;
        setItem(res.item);
        setIsDemo(res.isDemo);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load item details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 pt-28 pb-20">
        <LoadingSpinner label="Loading item details..." />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-3xl px-4 pt-28 pb-20">
        <ErrorMessage message={error || 'Listing not found.'} />
        <Link
          to="/explore"
          className="mt-6 inline-flex items-center gap-2 font-mono text-label uppercase text-cyan-glow hover:underline"
        >
          <ArrowLeft className="size-4" />
          Back to Explore
        </Link>
      </div>
    );
  }

  const images =
    item.images && item.images.length > 0
      ? item.images.map((i) => i.image_url)
      : ['/items/textbook.svg'];

  const isOwner = Boolean(user && user.uid === item.owner_id);
  const requestType: RequestType =
    item.listing_type === 'Sell'
      ? 'Buy'
      : item.listing_type === 'Exchange'
        ? 'Exchange'
        : 'Borrow';

  const ctaLabel =
    item.listing_type === 'Sell'
      ? 'Send Buy / Contact Request'
      : item.listing_type === 'Exchange'
        ? 'Request Exchange'
        : 'Request to Borrow';

  const handleRequestSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setRequestError(null);
    setRequestSuccess(null);

    if (!isConfigured || isDemo || item.is_demo) {
      setRequestError(
        'This is a sample catalog listing. Connect Firebase in .env and sign in with a real student account to send live requests.',
      );
      return;
    }

    if (!user || !profile) {
      navigate('/login', {state: {from: `/items/${item.id}`}});
      return;
    }

    if (isOwner) {
      setRequestError('You cannot request your own listing.');
      return;
    }

    if (message.trim().length < 5) {
      setRequestError('Please include a brief pickup or offer message (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await createExchangeRequest({
        item,
        requester: profile,
        requestType,
        message,
      });
      setRequestSuccess('Request sent! Track its status anytime in your Requests dashboard.');
      setMessage('');
    } catch (err) {
      setRequestError(err instanceof Error ? err.message : 'Unable to send request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <Link
        to="/explore"
        className="inline-flex items-center gap-2 font-mono text-label uppercase text-regolith/75 transition hover:text-cyan-glow"
      >
        <ArrowLeft className="size-4" />
        Back to Explore
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-7">
          <div className="glass-card overflow-hidden rounded-3xl">
            <img
              src={images[activeImage]}
              alt={item.title}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`size-20 shrink-0 overflow-hidden rounded-xl ring-2 transition ${
                    idx === activeImage ? 'ring-cyan-glow' : 'opacity-65 ring-white/10 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt={`${item.title} view ${idx + 1}`} className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details + Request Action */}
        <div className="space-y-6 lg:col-span-5">
          <div className="glass-panel rounded-3xl p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-cyan-glow/15 px-2.5 py-1 font-mono text-label uppercase text-cyan-glow ring-1 ring-cyan-glow/30">
                {item.category}
              </span>
              <span className="rounded-md bg-white/5 px-2.5 py-1 font-mono text-label uppercase text-regolith ring-1 ring-white/15">
                {item.condition}
              </span>
              <span
                className={`rounded-md px-2.5 py-1 font-mono text-label uppercase ring-1 ${
                  item.availability === 'Available'
                    ? 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/35'
                    : 'bg-amber-400/15 text-amber-200 ring-amber-400/35'
                }`}
              >
                {item.availability}
              </span>
            </div>

            <h1 className="mt-4 font-display text-2xl leading-tight text-white uppercase">
              {item.title}
            </h1>

            <div className="mt-4 flex items-center gap-2 font-mono text-sm">
              {item.listing_type === 'Sell' && (
                <span className="inline-flex items-center gap-1.5 font-display text-2xl text-cyan-glow">
                  <Tag className="size-5" />${Number(item.price ?? 0).toFixed(0)}
                </span>
              )}
              {item.listing_type === 'Exchange' && (
                <span className="inline-flex items-center gap-2 text-violet-300">
                  <Repeat className="size-4" />
                  Exchange: {item.exchange_preference || 'Open to student swaps'}
                </span>
              )}
              {item.listing_type === 'Borrow' && (
                <span className="inline-flex items-center gap-2 text-emerald-300">
                  <Clock className="size-4" />
                  Borrow term: {item.borrow_duration || 'Short-term campus loan'}
                </span>
              )}
            </div>

            <p className="mt-5 text-body leading-relaxed text-regolith/80">{item.description}</p>

            {/* Owner Card */}
            <div className="mt-6 rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/10">
              <p className="font-mono text-[0.625rem] uppercase text-regolith/50">Listed By</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-white">
                    {item.owner?.full_name || 'Verified Campus Student'}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-regolith/65">
                    <GraduationCap className="size-3.5 text-cyan-glow" />
                    {item.owner?.department || 'Campus'} · {item.owner?.academic_year || 'Student'}
                  </p>
                </div>
                <ShieldCheck className="size-5 text-emerald-400" />
              </div>
            </div>
          </div>

          {/* Request Action Form */}
          <div className="glass-panel rounded-3xl p-6 sm:p-7">
            <h2 className="font-display text-sm tracking-wider text-white uppercase">
              {isOwner ? 'Your Listing' : ctaLabel}
            </h2>

            {isOwner ? (
              <div className="mt-3 space-y-3">
                <p className="text-sm text-regolith/70">
                  This item belongs to you. Manage edits, availability, or incoming requests from
                  your dashboard.
                </p>
                <Link
                  to="/dashboard"
                  className="inline-block rounded-xl bg-white/10 px-4 py-2.5 font-mono text-label uppercase text-white ring-1 ring-white/15 hover:bg-white/15"
                >
                  Open Dashboard
                </Link>
              </div>
            ) : item.availability !== 'Available' ? (
              <p className="mt-3 text-sm text-amber-200/90">
                This item is currently marked as <strong>{item.availability}</strong> and is not
                accepting new requests.
              </p>
            ) : (
              <form onSubmit={handleRequestSubmit} className="mt-4 space-y-4">
                {requestError && <ErrorMessage message={requestError} />}
                {requestSuccess && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-emerald-400/35 bg-emerald-950/30 p-3.5 text-xs text-emerald-100">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                    <span>{requestSuccess}</span>
                  </div>
                )}

                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    item.listing_type === 'Exchange'
                      ? 'Suggest what item you want to swap and a campus meetup spot...'
                      : item.listing_type === 'Borrow'
                        ? 'Mention your needed dates and where on campus you can meet...'
                        : 'Say hello and suggest a campus pickup spot (e.g. Library Cafe)...'
                  }
                  className="w-full rounded-xl bg-white/[0.04] px-4 py-3 text-sm text-white ring-1 ring-white/15 outline-none placeholder:text-regolith/40 focus:ring-cyan-glow"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-glow to-electric px-5 py-3.5 font-mono text-label font-medium uppercase text-void shadow-[0_0_24px_rgba(56,189,248,0.3)] transition hover:brightness-110 disabled:opacity-50"
                >
                  <Send className="size-4" />
                  {submitting ? 'Sending Request...' : ctaLabel}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
