import {useCallback, useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Edit3,
  Layers,
  Package,
  PlusCircle,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import {ConfirmationDialog} from '../components/ConfirmationDialog';
import {DashboardCard} from '../components/DashboardCard';
import {EmptyState} from '../components/EmptyState';
import {ErrorMessage} from '../components/ErrorMessage';
import {ItemForm} from '../components/ItemForm';
import {LoadingSpinner} from '../components/LoadingSpinner';
import {useAuth} from '../context/AuthContext';
import {
  deleteItemListing,
  fetchUserItems,
  updateItemDetails,
  type CreateItemInput,
} from '../services/itemService';
import {fetchUserRequests} from '../services/requestService';
import type {ExchangeRequest, ItemAvailability, MarketplaceItem} from '../types/marketplace';

export function DashboardPage() {
  const {user, profile} = useAuth();
  const [myItems, setMyItems] = useState<MarketplaceItem[]>([]);
  const [incoming, setIncoming] = useState<ExchangeRequest[]>([]);
  const [outgoing, setOutgoing] = useState<ExchangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingItem, setEditingItem] = useState<MarketplaceItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MarketplaceItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [itemsRes, reqRes] = await Promise.all([
        fetchUserItems(user.uid),
        fetchUserRequests(user.uid),
      ]);
      setMyItems(itemsRes);
      setIncoming(reqRes.incoming);
      setOutgoing(reqRes.outgoing);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleEditSave = async (values: CreateItemInput) => {
    if (!user || !editingItem) return;
    setSavingEdit(true);
    try {
      await updateItemDetails(editingItem.id, user.uid, values);
      setEditingItem(null);
      await loadData();
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAvailabilityChange = async (item: MarketplaceItem, availability: ItemAvailability) => {
    if (!user) return;
    try {
      await updateItemDetails(item.id, user.uid, {availability});
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update availability.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!user || !deleteTarget) return;
    setDeleting(true);
    try {
      await deleteItemListing(deleteTarget.id, user.uid);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete listing.');
    } finally {
      setDeleting(false);
    }
  };

  const activeListings = myItems.filter((i) => i.availability === 'Available').length;
  const pendingCount = incoming.filter((r) => r.status === 'pending').length;
  const acceptedCount = incoming.filter((r) => r.status === 'accepted').length;
  const rejectedCount = incoming.filter((r) => r.status === 'rejected').length;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-label uppercase text-cyan-glow">Student Workspace</p>
          <h1 className="mt-2 font-display text-display text-white uppercase">
            Welcome, {profile?.full_name?.split(' ')[0] || 'Student'}
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/requests"
            className="rounded-xl px-4 py-2.5 font-mono text-label uppercase text-white ring-1 ring-white/15 transition hover:bg-white/5"
          >
            Manage Requests ({pendingCount})
          </Link>
          <Link
            to="/add-item"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-glow to-electric px-5 py-2.5 font-mono text-label font-medium uppercase text-void transition hover:brightness-110"
          >
            <PlusCircle className="size-4" />
            Add Item
          </Link>
        </div>
      </div>

      {error && (
        <div className="mt-6">
          <ErrorMessage message={error} onRetry={loadData} />
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading your campus dashboard..." />
      ) : (
        <>
          {/* KPI Summary Cards */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <DashboardCard
              label="My Listings"
              value={myItems.length}
              icon={<Package className="size-4" />}
              accent="cyan"
            />
            <DashboardCard
              label="Active Listings"
              value={activeListings}
              icon={<Layers className="size-4" />}
              accent="emerald"
            />
            <DashboardCard
              label="Pending Requests"
              value={pendingCount}
              icon={<Clock className="size-4" />}
              accent="amber"
            />
            <DashboardCard
              label="Accepted"
              value={acceptedCount}
              icon={<CheckCircle2 className="size-4" />}
              accent="emerald"
            />
            <DashboardCard
              label="Rejected"
              value={rejectedCount}
              icon={<XCircle className="size-4" />}
              accent="violet"
            />
            <DashboardCard
              label="Items Requested"
              value={outgoing.length}
              icon={<Send className="size-4" />}
              accent="cyan"
            />
          </div>

          {/* Edit Form Modal / Drawer */}
          {editingItem && (
            <div className="glass-panel mt-10 rounded-3xl p-6 sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-display text-lg text-white uppercase">
                  Edit: {editingItem.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="font-mono text-label uppercase text-regolith/70 hover:text-white"
                >
                  Cancel
                </button>
              </div>
              <ItemForm
                initialValues={editingItem}
                includeImages={false}
                submitLabel="Save Listing Changes"
                loading={savingEdit}
                onSubmit={handleEditSave}
              />
            </div>
          )}

          {/* My Listings Section */}
          <section className="mt-12">
            <h2 className="font-display text-xl text-white uppercase">My Campus Listings</h2>

            {myItems.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="No listings yet"
                  description="List an unused textbook, calculator, or gadget to start selling, swapping, or lending."
                  action={
                    <Link
                      to="/add-item"
                      className="rounded-xl bg-cyan-glow px-5 py-2.5 font-mono text-label font-medium uppercase text-void"
                    >
                      Create Your First Listing
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {myItems.map((item) => (
                  <div
                    key={item.id}
                    className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={item.images?.[0]?.image_url || '/items/textbook.svg'}
                        alt={item.title}
                        className="size-16 shrink-0 rounded-xl bg-void-2 object-cover ring-1 ring-white/10"
                      />
                      <div>
                        <span className="font-mono text-[0.625rem] uppercase text-cyan-glow">
                          {item.listing_type} · {item.category}
                        </span>
                        <Link
                          to={`/items/${item.id}`}
                          className="mt-1 block font-display text-sm text-white uppercase hover:text-cyan-glow"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-1 font-mono text-xs text-regolith/60">
                          {item.listing_type === 'Sell' ? `$${item.price ?? 0}` : item.condition}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Availability for ${item.title}`}
                        value={item.availability}
                        onChange={(e) =>
                          handleAvailabilityChange(item, e.target.value as ItemAvailability)
                        }
                        className="rounded-lg bg-void px-2.5 py-2 font-mono text-[0.6875rem] uppercase text-white ring-1 ring-white/15 outline-none"
                      >
                        <option value="Available">Available</option>
                        <option value="Reserved">Reserved</option>
                        <option value="Sold">Sold</option>
                        <option value="Exchanged">Exchanged</option>
                        <option value="Lent Out">Lent Out</option>
                        <option value="Unavailable">Unavailable</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => setEditingItem(item)}
                        aria-label={`Edit ${item.title}`}
                        className="rounded-lg bg-white/5 p-2 text-regolith ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white"
                      >
                        <Edit3 className="size-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Delete ${item.title}`}
                        className="rounded-lg bg-rose-500/10 p-2 text-rose-300 ring-1 ring-rose-400/25 transition hover:bg-rose-500/25"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Items I Have Requested */}
          <section className="mt-12">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-white uppercase">Items I Have Requested</h2>
              <Link
                to="/requests"
                className="font-mono text-label uppercase text-cyan-glow hover:underline"
              >
                View All Requests
              </Link>
            </div>

            {outgoing.length === 0 ? (
              <p className="mt-3 text-sm text-regolith/65">
                You haven’t requested any items yet.{' '}
                <Link to="/explore" className="text-cyan-glow hover:underline">
                  Explore campus listings
                </Link>
                .
              </p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {outgoing.slice(0, 6).map((req) => (
                  <Link
                    key={req.id}
                    to={`/items/${req.item_id}`}
                    className="glass-card rounded-2xl p-4 transition hover:border-cyan-glow/35"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[0.625rem] uppercase text-cyan-glow">
                        {req.request_type}
                      </span>
                      <span className="font-mono text-[0.625rem] uppercase text-regolith/75">
                        {req.status}
                      </span>
                    </div>
                    <p className="mt-2 font-display text-sm text-white uppercase">
                      {req.item?.title || 'Campus Item'}
                    </p>
                    <p className="mt-1 text-xs text-regolith/60">
                      Owner: {req.owner?.full_name || 'Student'}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Delete Campus Listing?"
        description={`Are you sure you want to permanently remove "${deleteTarget?.title}"? Any associated requests will also be deleted.`}
        confirmLabel="Delete Listing"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
