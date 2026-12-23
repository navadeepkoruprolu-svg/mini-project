import {Link} from 'react-router-dom';
import {ArrowUpRight, Clock, Repeat, Tag} from 'lucide-react';
import type {MarketplaceItem} from '../types/marketplace';

const FALLBACK_IMG = '/items/textbook.svg';

const TYPE_STYLES = {
  Sell: 'bg-cyan-glow/15 text-cyan-glow ring-cyan-glow/35',
  Exchange: 'bg-violet-glow/15 text-violet-300 ring-violet-glow/35',
  Borrow: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/35',
} as const;

interface ProductCardProps {
  item: MarketplaceItem;
}

export function ProductCard({item}: ProductCardProps) {
  const imageUrl = item.images?.[0]?.image_url || FALLBACK_IMG;

  return (
    <Link
      to={`/items/${item.id}`}
      className="glass-card group flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1.5 hover:border-cyan-glow/35 hover:shadow-[0_24px_60px_-24px_rgba(56,189,248,0.35)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-void-2">
        <img
          src={imageUrl}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-transparent" />

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.14em] uppercase ring-1 backdrop-blur-md ${TYPE_STYLES[item.listing_type]}`}
          >
            {item.listing_type === 'Sell' && <Tag className="size-3" />}
            {item.listing_type === 'Exchange' && <Repeat className="size-3" />}
            {item.listing_type === 'Borrow' && <Clock className="size-3" />}
            {item.listing_type}
          </span>
          {item.availability !== 'Available' && (
            <span className="rounded-md bg-amber-500/20 px-2 py-1 font-mono text-[0.625rem] tracking-[0.14em] text-amber-200 uppercase ring-1 ring-amber-400/40 backdrop-blur-md">
              {item.availability}
            </span>
          )}
        </div>

        <span className="absolute right-3 bottom-3 rounded-md bg-void/75 px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.12em] text-regolith uppercase backdrop-blur-md">
          {item.condition}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[0.625rem] tracking-[0.15em] text-cyan-glow/90 uppercase">
            {item.category}
          </span>
          {item.is_demo && (
            <span className="font-mono text-[0.6rem] tracking-[0.14em] text-regolith/45 uppercase">
              Sample
            </span>
          )}
        </div>

        <h3 className="mt-2 line-clamp-2 font-display text-sm leading-snug tracking-wide text-white uppercase group-hover:text-cyan-glow">
          {item.title}
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-regolith/65">
          {item.description}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5">
          <div>
            {item.listing_type === 'Sell' && (
              <p className="font-display text-lg text-white">
                ${Number(item.price ?? 0).toFixed(0)}
              </p>
            )}
            {item.listing_type === 'Exchange' && (
              <p className="line-clamp-1 font-mono text-xs text-violet-300">
                Swap: {item.exchange_preference || 'Open to offers'}
              </p>
            )}
            {item.listing_type === 'Borrow' && (
              <p className="line-clamp-1 font-mono text-xs text-emerald-300">
                {item.borrow_duration || 'Short-term campus loan'}
              </p>
            )}
          </div>
          <span className="inline-flex size-8 items-center justify-center rounded-lg bg-white/5 text-regolith transition group-hover:bg-cyan-glow group-hover:text-void">
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
