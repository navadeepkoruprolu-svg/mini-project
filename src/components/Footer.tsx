import {Link} from 'react-router-dom';
import {ArrowUp, Recycle} from 'lucide-react';
import {ITEM_CATEGORIES} from '../data/sampleItems';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-void px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-glow to-violet-glow text-void">
                <Recycle className="size-4" />
              </span>
              <span className="font-display text-sm tracking-[0.26em] uppercase">ReUseIt</span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-regolith/65">
              Give your unused items a second life. A sustainable campus exchange where students
              buy, sell, swap, and borrow textbooks, electronics, calculators, and lab kits.
            </p>
            <p className="mt-4 font-mono text-label uppercase text-cyan-glow/80">
              Zero shipping waste · Campus-only trust
            </p>
          </div>

          <div>
            <h3 className="font-mono text-label uppercase text-white">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-regolith/65">
              <li><Link to="/explore" className="transition hover:text-white">Explore Items</Link></li>
              <li><Link to="/add-item" className="transition hover:text-white">List an Item</Link></li>
              <li><Link to="/dashboard" className="transition hover:text-white">Student Dashboard</Link></li>
              <li><Link to="/requests" className="transition hover:text-white">Manage Requests</Link></li>
              <li><Link to="/profile" className="transition hover:text-white">Student Profile</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-label uppercase text-white">Categories</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-regolith/65">
              {ITEM_CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/explore?category=${encodeURIComponent(cat)}`}
                    className="transition hover:text-white"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 font-mono text-label uppercase text-regolith/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} ReUseIt · Campus Item Exchange</span>
          <button
            type="button"
            onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
            className="inline-flex items-center gap-1.5 self-start text-regolith/70 transition hover:text-cyan-glow sm:self-auto"
          >
            Back to top <ArrowUp className="size-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
