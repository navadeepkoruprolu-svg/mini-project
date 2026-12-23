import {ITEM_CATEGORIES} from '../data/sampleItems';
import type {ItemCategory} from '../types/marketplace';

interface CategoryFilterProps {
  selected: ItemCategory | 'All';
  onSelect: (category: ItemCategory | 'All') => void;
}

export function CategoryFilter({selected, onSelect}: CategoryFilterProps) {
  const options: (ItemCategory | 'All')[] = ['All', ...ITEM_CATEGORIES];
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
      {options.map((cat) => {
        const active = selected === cat;
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onSelect(cat)}
            className={`rounded-full px-3.5 py-1.5 font-mono text-label uppercase transition ${
              active
                ? 'bg-cyan-glow text-void shadow-[0_0_24px_rgba(56,189,248,0.35)]'
                : 'bg-white/[0.04] text-regolith/75 ring-1 ring-white/10 hover:bg-white/[0.08] hover:text-white'
            }`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
