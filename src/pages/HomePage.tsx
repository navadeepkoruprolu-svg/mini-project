import {lazy, Suspense, useEffect, useRef, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  FlaskConical,
  Headphones,
  Laptop,
  Leaf,
  Package,
  PencilRuler,
  PlusCircle,
  Repeat,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {LoadingSpinner} from '../components/LoadingSpinner';
import {ProductCard} from '../components/ProductCard';
import {ProductGrid} from '../components/ProductGrid';
import {RippleBackground} from '../components/RippleBackground';
import {SearchBar} from '../components/SearchBar';
import {SAMPLE_ITEMS} from '../data/sampleItems';
import {useReveals} from '../hooks/useReveals';
import {clamp, easeOutCubic, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {fetchItems} from '../services/itemService';
import type {ItemCategory, MarketplaceItem} from '../types/marketplace';

const HeroScene3D = lazy(() =>
  import('../components/HeroScene3D').then((m) => ({default: m.HeroScene3D})),
);

const CATEGORY_CARDS: {name: ItemCategory; subtitle: string; icon: typeof BookOpen}[] = [
  {name: 'Textbooks', subtitle: 'Course editions & guides', icon: BookOpen},
  {name: 'Calculators', subtitle: 'Scientific & graphing', icon: Calculator},
  {name: 'Lab Equipment', subtitle: 'Arduino, meters & coats', icon: FlaskConical},
  {name: 'Stationery', subtitle: 'Drafting kits & tablets', icon: PencilRuler},
  {name: 'Laptops', subtitle: 'Coding & studio machines', icon: Laptop},
  {name: 'Headphones', subtitle: 'ANC & studio headsets', icon: Headphones},
  {name: 'Backpacks & Dorm', subtitle: 'Commuter bags & gear', icon: Package},
];

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'List Unused Gear',
    detail: 'Snap photos of textbooks, calculators, or lab kits in 60 seconds and choose Sell, Exchange, or Borrow.',
  },
  {
    step: '02',
    title: 'Match on Campus',
    detail: 'Verified students discover your item by department or course need and send a direct campus request.',
  },
  {
    step: '03',
    title: 'Accept & Reserve',
    detail: 'Approve the best request from your dashboard — availability updates automatically to prevent double booking.',
  },
  {
    step: '04',
    title: 'Second Life',
    detail: 'Hand off at the library or student union with zero shipping boxes, saving cash and cutting campus waste.',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const revealsRef = useReveals<HTMLDivElement>();
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState<MarketplaceItem[]>(SAMPLE_ITEMS);
  const [isDemo, setIsDemo] = useState(true);
  const [loading, setLoading] = useState(true);

  // Refs for performant rAF scroll animations (no setState during scroll)
  const heroBgRef = useRef<HTMLDivElement>(null);
  const heroStageRef = useRef<HTMLDivElement>(null);
  const reelSectionRef = useRef<HTMLElement>(null);
  const reelTrackRef = useRef<HTMLDivElement>(null);
  const reelCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const journeySectionRef = useRef<HTMLElement>(null);
  const journeyPathRef = useRef<SVGPathElement>(null);
  const journeyDotRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    let active = true;
    fetchItems({sortBy: 'newest'})
      .then((res) => {
        if (!active) return;
        if (res.items.length > 0) {
          setItems(res.items);
          setIsDemo(res.isDemo);
        } else {
          setItems(SAMPLE_ITEMS);
          setIsDemo(true);
        }
      })
      .catch(() => {
        if (active) {
          setItems(SAMPLE_ITEMS);
          setIsDemo(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let lastScroll = -1;
    return onFrame(() => {
      const sy = window.scrollY;
      if (Math.abs(sy - lastScroll) < 0.5) return;
      lastScroll = sy;

      // 1. Subtle Hero Parallax
      if (heroBgRef.current && heroStageRef.current) {
        const p = clamp(sy / Math.max(1, window.innerHeight));
        heroBgRef.current.style.transform = `translate3d(0, ${p * 42}px, 0)`;
        heroStageRef.current.style.transform = `translate3d(0, ${-p * 26}px, 0) scale(${1 - p * 0.04})`;
      }

      // 2. Pinned Horizontal Product Gallery (SELENE-inspired center highlight)
      const reelRoot = reelSectionRef.current;
      const track = reelTrackRef.current;
      if (reelRoot && track) {
        const {p, rect, vh} = pinProgress(reelRoot);
        if (rect.bottom >= 0 && rect.top <= vh) {
          const vw = window.innerWidth;
          const k = range(p, 0.05, 0.95);
          const travel = Math.max(0, track.scrollWidth - vw + Math.min(vw * 0.25, 220));
          track.style.transform = `translate3d(${-k * travel}px, 0, 0)`;

          reelCardRefs.current.forEach((card) => {
            if (!card) return;
            const r = card.getBoundingClientRect();
            const centerOffset = Math.abs(r.left + r.width / 2 - vw * 0.55) / Math.max(1, vw * 0.55);
            const focus = clamp(1 - centerOffset * 0.65, 0.45, 1);
            card.style.opacity = String(focus);
            card.style.transform = `scale(${0.92 + focus * 0.08})`;
          });
        }
      }

      // 3. Scroll-inked Reuse Journey Trajectory
      const jRoot = journeySectionRef.current;
      const jPath = journeyPathRef.current;
      const jDot = journeyDotRef.current;
      if (jRoot && jPath && jDot) {
        const rect = jRoot.getBoundingClientRect();
        const vh = window.innerHeight;
        const p = clamp((vh * 0.85 - rect.top) / Math.max(1, rect.height + vh * 0.25));
        const eased = easeOutCubic(p);
        jPath.style.strokeDashoffset = String(1 - eased);
        const len = jPath.getTotalLength();
        const pt = jPath.getPointAtLength(len * eased);
        jDot.setAttribute('cx', String(pt.x));
        jDot.setAttribute('cy', String(pt.y));
      }
    });
  }, [items.length]);

  const featuredItems = items.slice(0, 4);
  const recentItems = items.slice(0, 8);
  const reelItems = items.slice(0, 6);

  return (
    <div ref={revealsRef} className="overflow-x-clip">
      {/* ============================================================
          SECTION 1: CINEMATIC 3D HERO + RIPPLE WEBGL BACKGROUND
      ============================================================ */}
      <section className="relative flex min-h-screen items-center overflow-hidden bg-void pt-24 pb-16">
        <div ref={heroBgRef} className="pointer-events-none absolute inset-0 will-change-transform">
          <RippleBackground
            amplitude={0.5}
            wavelength={80}
            rings={2}
            speed={0.65}
            decay={1}
            refraction={100}
            dispersion={0.5}
            shine={0.5}
            interval={0}
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_35%,rgba(56,189,248,0.14),transparent_48%),radial-gradient(circle_at_20%_75%,rgba(139,92,246,0.16),transparent_52%)]" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-void to-transparent" />
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] px-3.5 py-1.5 font-mono text-[0.6875rem] tracking-[0.16em] text-cyan-glow uppercase ring-1 ring-cyan-glow/30 backdrop-blur-md">
              <Sparkles className="size-3.5" />
              Give your unused items a second life.
            </div>

            <h1 className="mt-6 font-display text-hero text-white uppercase">
              GIVE IT A{' '}
              <span className="text-gradient-electric block sm:inline">SECOND LIFE.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lead text-regolith/80">
              Buy, sell, exchange and borrow useful items within your campus. Save money, reduce
              waste and help your campus community.
            </p>

            <div className="mt-7 max-w-lg">
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                onSubmit={() =>
                  navigate(`/explore${searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : ''}`)
                }
              />
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-glow to-electric px-6 py-3.5 font-mono text-label font-medium uppercase text-void shadow-[0_0_32px_rgba(56,189,248,0.35)] transition hover:brightness-110"
              >
                <Compass className="size-4" />
                Explore Items
              </Link>
              <Link
                to="/add-item"
                className="inline-flex items-center gap-2 rounded-xl bg-white/[0.05] px-6 py-3.5 font-mono text-label uppercase text-white ring-1 ring-white/20 backdrop-blur-md transition hover:bg-white/[0.1] hover:ring-cyan-glow/50"
              >
                <PlusCircle className="size-4 text-cyan-glow" />
                List an Item
              </Link>
            </div>

            <p className="mt-5 font-mono text-[0.65rem] tracking-[0.16em] text-regolith/50 uppercase">
              Tip: Click anywhere on the hero backdrop for a subtle WebGL wave ripple
            </p>
          </div>

          <div ref={heroStageRef} className="relative lg:col-span-6 will-change-transform">
            <div className="brackets pointer-events-none absolute -inset-2 text-cyan-glow/30" aria-hidden="true" />
            <Suspense fallback={<LoadingSpinner label="Initializing 3D Campus Stage..." />}>
              <HeroScene3D />
            </Suspense>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 2: PRODUCT CATEGORIES
      ============================================================ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between" data-reveal>
          <div>
            <p className="font-mono text-label uppercase text-cyan-glow">Campus Categories</p>
            <h2 className="mt-3 font-display text-display text-white uppercase">
              Built for every semester
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 font-mono text-label uppercase text-regolith/75 transition hover:text-cyan-glow"
          >
            View all listings <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_CARDS.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                to={`/explore?category=${encodeURIComponent(cat.name)}`}
                data-reveal
                style={{transitionDelay: `${idx * 55}ms`}}
                className="glass-card group flex items-center gap-4 rounded-2xl p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-glow/40"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-cyan-glow/10 text-cyan-glow ring-1 ring-cyan-glow/25 transition group-hover:bg-cyan-glow group-hover:text-void">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-display text-sm tracking-wide text-white uppercase">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-xs text-regolith/60">{cat.subtitle}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ============================================================
          SECTION 3: HORIZONTAL PRODUCT GALLERY (PINNED SCROLL REEL)
      ============================================================ */}
      <section
        ref={reelSectionRef}
        aria-labelledby="reel-title"
        className="relative bg-void-2/60"
        style={{height: '240svh'}}
      >
        <div className="sticky top-0 flex h-screen-s flex-col justify-center overflow-hidden border-y border-white/10 pt-16">
          <div className="mx-auto mb-8 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="font-mono text-label uppercase text-cyan-glow">Curated Campus Reel</p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="reel-title" className="font-display text-display text-white uppercase">
                Spotlight on student gear
              </h2>
              <p className="font-mono text-label uppercase text-regolith/55">
                Scroll to glide through featured listings
              </p>
            </div>
          </div>

          <div
            ref={reelTrackRef}
            className="flex gap-6 pl-4 will-change-transform sm:pl-[8vw]"
          >
            {reelItems.map((item, idx) => (
              <div
                key={item.id}
                ref={(el) => {
                  reelCardRefs.current[idx] = el;
                }}
                className="w-[78vw] shrink-0 transition-opacity duration-200 sm:w-[46vw] md:w-[320px] lg:w-[350px]"
              >
                <ProductCard item={item} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4: FEATURED & RECENTLY LISTED ITEMS
      ============================================================ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between" data-reveal>
          <div>
            <p className="font-mono text-label uppercase text-violet-glow">
              {isDemo ? 'Sample Campus Catalog' : 'Live Campus Feed'}
            </p>
            <h2 className="mt-3 font-display text-display text-white uppercase">
              Featured & Recently Listed
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-4 py-2.5 font-mono text-label uppercase text-white ring-1 ring-white/15 transition hover:border-cyan-glow/40 hover:text-cyan-glow"
          >
            Browse All {items.length} Items <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="mt-10">
          {loading ? (
            <LoadingSpinner label="Loading campus items..." />
          ) : (
            <ProductGrid items={recentItems.length >= 4 ? recentItems : featuredItems} />
          )}
        </div>
      </section>

      {/* ============================================================
          SECTION 5: ANIMATED REUSE JOURNEY (HOW REUSEIT WORKS)
      ============================================================ */}
      <section
        ref={journeySectionRef}
        className="relative border-y border-white/10 bg-void-2/50 py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-reveal>
            <p className="font-mono text-label uppercase text-cyan-glow">How ReUseIt Works</p>
            <h2 className="mt-3 font-display text-display text-white uppercase">
              From dorm shelf to next semester
            </h2>
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-white/10 bg-void/70 p-4 sm:p-6">
            <svg
              viewBox="0 0 1000 120"
              className="h-16 w-full sm:h-24"
              role="img"
              aria-label="Animated reuse trajectory path"
            >
              <path
                d="M 40 70 C 240 15, 400 110, 560 55 C 720 5, 840 95, 960 55"
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="2"
                strokeDasharray="6 8"
              />
              <path
                ref={journeyPathRef}
                d="M 40 70 C 240 15, 400 110, 560 55 C 720 5, 840 95, 960 55"
                pathLength={1}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="3"
                strokeDasharray="1 1"
                strokeDashoffset="1"
              />
              <circle ref={journeyDotRef} cx="40" cy="70" r="7" fill="#a78bfa" />
            </svg>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_STEPS.map((item, idx) => (
              <div
                key={item.step}
                data-reveal
                style={{transitionDelay: `${idx * 80}ms`}}
                className="glass-card rounded-2xl p-6"
              >
                <span className="font-mono text-label text-cyan-glow">STEP {item.step}</span>
                <h3 className="mt-3 font-display text-base text-white uppercase">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-regolith/70">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 6: CAMPUS SUSTAINABILITY STATS & CTA
      ============================================================ */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3" data-reveal>
          <div className="glass-card rounded-2xl p-6">
            <Leaf className="size-6 text-emerald-400" />
            <p className="mt-4 font-display text-3xl text-white">72%</p>
            <p className="mt-1 font-mono text-label uppercase text-regolith/60">
              Average textbook cost saved vs retail
            </p>
          </div>
          <div className="glass-card rounded-2xl p-6">
            <Repeat className="size-6 text-cyan-glow" />
            <p className="mt-4 font-display text-3xl text-white">3 Modes</p>
            <p className="mt-1 font-mono text-label uppercase text-regolith/60">
              Sell, Exchange, or Borrow within campus
            </p>
          </div>
          <div className="glass-card rounded-2xl p-6">
            <ShieldCheck className="size-6 text-violet-glow" />
            <p className="mt-4 font-display text-3xl text-white">Zero Packaging</p>
            <p className="mt-1 font-mono text-label uppercase text-regolith/60">
              Direct campus handoffs · Firestore security rules
            </p>
          </div>
        </div>

        <div
          data-reveal
          className="glass-panel mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl p-8 md:flex-row md:items-center md:p-12"
        >
          <div>
            <p className="font-mono text-label uppercase text-cyan-glow">Ready to declutter?</p>
            <h2 className="mt-2 font-display text-display text-white uppercase">
              Turn dormant gear into campus value.
            </h2>
            <p className="mt-3 max-w-xl text-body text-regolith/75">
              List a calculator, lab kit, or textbook in under a minute and connect with students
              across every department.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/add-item"
              className="rounded-xl bg-gradient-to-r from-cyan-glow to-electric px-6 py-3.5 font-mono text-label font-medium uppercase text-void shadow-[0_0_28px_rgba(56,189,248,0.3)] transition hover:brightness-110"
            >
              List an Item
            </Link>
            <Link
              to="/register"
              className="rounded-xl px-6 py-3.5 font-mono text-label uppercase text-white ring-1 ring-white/20 transition hover:bg-white/10"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
