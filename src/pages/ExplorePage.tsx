import {useEffect, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {Info, PlusCircle} from 'lucide-react';
import {CategoryFilter} from '../components/CategoryFilter';
import {ErrorMessage} from '../components/ErrorMessage';
import {FilterPanel} from '../components/FilterPanel';
import {LoadingSpinner} from '../components/LoadingSpinner';
import {ProductGrid} from '../components/ProductGrid';
import {SearchBar} from '../components/SearchBar';
import {fetchItems} from '../services/itemService';
import type {ItemCategory, ItemFilters, MarketplaceItem} from '../types/marketplace';

const DEFAULT_FILTERS: ItemFilters = {
  search: '',
  category: 'All',
  listingType: 'All',
  condition: 'All',
  maxPrice: 0,
  sortBy: 'newest',
};

export function ExplorePage() {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState<ItemFilters>(() => ({
    ...DEFAULT_FILTERS,
    search: searchParams.get('q') ?? '',
    category: (searchParams.get('category') as ItemCategory | 'All') || 'All',
  }));
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = searchParams.get('q') ?? '';
    const cat = (searchParams.get('category') as ItemCategory | 'All') || 'All';
    setFilters((prev) => ({...prev, search: q, category: cat}));
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchItems(filters)
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setIsDemo(res.isDemo);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load items.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-label uppercase text-cyan-glow">Campus Inventory</p>
          <h1 className="mt-2 font-display text-display text-white uppercase">Explore Items</h1>
        </div>
        <Link
          to="/add-item"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-cyan-glow to-electric px-5 py-3 font-mono text-label font-medium uppercase text-void transition hover:brightness-110 sm:self-auto"
        >
          <PlusCircle className="size-4" />
          List an Item
        </Link>
      </div>

      {isDemo && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-cyan-glow/25 bg-cyan-glow/[0.06] px-4 py-3 text-xs text-regolith/85">
          <Info className="mt-0.5 size-4 shrink-0 text-cyan-glow" />
          <p>
            Showing realistic <strong>sample campus listings</strong> because Firebase environment
            variables are not set yet. Connect your Firebase project in <code className="font-mono">.env</code>{' '}
            to browse and publish live listings.
          </p>
        </div>
      )}

      <div className="mt-8 space-y-5">
        <SearchBar
          value={filters.search}
          onChange={(search) => setFilters((prev) => ({...prev, search}))}
        />

        <CategoryFilter
          selected={filters.category}
          onSelect={(category) => setFilters((prev) => ({...prev, category}))}
        />

        <FilterPanel
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(DEFAULT_FILTERS)}
        />
      </div>

      <div className="mt-8">
        {error && <ErrorMessage message={error} onRetry={() => setFilters({...filters})} />}

        {loading ? (
          <LoadingSpinner label="Searching campus listings..." />
        ) : (
          <>
            <p className="mb-4 font-mono text-label uppercase text-regolith/60">
              Showing {items.length} {items.length === 1 ? 'item' : 'items'}
            </p>
            <ProductGrid
              items={items}
              emptyTitle="No items match your filters"
              emptyDescription="Try resetting your price ceiling, switching listing type, or searching a broader term."
              emptyAction={
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_FILTERS)}
                  className="rounded-xl bg-cyan-glow px-5 py-2.5 font-mono text-label font-medium uppercase text-void"
                >
                  Reset All Filters
                </button>
              }
            />
          </>
        )}
      </div>
    </div>
  );
}
