import {RotateCcw, SlidersHorizontal} from 'lucide-react';
import {ITEM_CONDITIONS, LISTING_TYPES} from '../data/sampleItems';
import type {ItemFilters} from '../types/marketplace';

interface FilterPanelProps {
  filters: ItemFilters;
  onChange: (next: ItemFilters) => void;
  onReset: () => void;
}

export function FilterPanel({filters, onChange, onReset}: FilterPanelProps) {
  const selectClass =
    'w-full rounded-lg bg-void px-3 py-2.5 text-sm text-white ring-1 ring-white/15 outline-none focus:ring-cyan-glow';

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-cyan-glow" />
          <span className="font-mono text-label uppercase text-white">Refine Results</span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 font-mono text-label uppercase text-regolith/65 transition hover:text-cyan-glow"
        >
          <RotateCcw className="size-3.5" />
          Reset
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <span className="mb-1.5 block font-mono text-label uppercase text-regolith/60">Listing Type</span>
          <select
            value={filters.listingType}
            onChange={(e) => onChange({...filters, listingType: e.target.value as ItemFilters['listingType']})}
            className={selectClass}
          >
            <option value="All">All Modes</option>
            {LISTING_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block font-mono text-label uppercase text-regolith/60">Condition</span>
          <select
            value={filters.condition}
            onChange={(e) => onChange({...filters, condition: e.target.value as ItemFilters['condition']})}
            className={selectClass}
          >
            <option value="All">Any Condition</option>
            {ITEM_CONDITIONS.map((cond) => (
              <option key={cond} value={cond}>
                {cond}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 flex items-center justify-between font-mono text-label uppercase text-regolith/60">
            <span>Max Sell Price</span>
            <span className="text-cyan-glow">
              {filters.maxPrice > 0 ? `$${filters.maxPrice}` : 'Any'}
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={600}
            step={10}
            value={filters.maxPrice}
            onChange={(e) => onChange({...filters, maxPrice: Number(e.target.value)})}
            className="mt-2 w-full accent-cyan-400"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block font-mono text-label uppercase text-regolith/60">Sort By</span>
          <select
            value={filters.sortBy}
            onChange={(e) => onChange({...filters, sortBy: e.target.value as ItemFilters['sortBy']})}
            className={selectClass}
          >
            <option value="newest">Newest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </label>
      </div>
    </div>
  );
}
