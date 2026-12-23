import type {MarketplaceItem} from '../types/marketplace';
import {EmptyState} from './EmptyState';
import {ProductCard} from './ProductCard';
import type {ReactNode} from 'react';

interface ProductGridProps {
  items: MarketplaceItem[];
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
}

export function ProductGrid({
  items,
  emptyTitle = 'No matching campus items',
  emptyDescription = 'Try clearing a filter or searching with another keyword.',
  emptyAction,
}: ProductGridProps) {
  if (items.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <ProductCard key={item.id} item={item} />
      ))}
    </div>
  );
}
