import {useState} from 'react';
import {Link, NavLink, useNavigate} from 'react-router-dom';
import {
  Compass,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  PlusCircle,
  Recycle,
  User,
  X,
} from 'lucide-react';
import {useAuth} from '../context/AuthContext';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const {user, profile, signOut} = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
      setOpen(false);
      navigate('/');
    } catch {
      // handled gracefully
    }
  };

  const linkClass = ({isActive}: {isActive: boolean}) =>
    `inline-flex items-center gap-1.5 font-mono text-label uppercase transition-colors ${
      isActive ? 'text-cyan-glow' : 'text-regolith/75 hover:text-white'
    }`;

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-void/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2.5 text-white"
          aria-label="ReUseIt Home"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-glow to-violet-glow text-void shadow-[0_0_20px_rgba(56,189,248,0.35)]">
            <Recycle className="size-5" />
          </span>
          <span className="flex flex-col">
            <span className="font-display text-sm tracking-[0.26em] text-white uppercase">
              ReUseIt
            </span>
            <span className="hidden font-mono text-[0.5625rem] tracking-[0.18em] text-cyan-glow/80 uppercase sm:block">
              Campus Exchange
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          <NavLink to="/explore" className={linkClass}>
            <Compass className="size-3.5" />
            Explore
          </NavLink>
          <NavLink to="/add-item" className={linkClass}>
            <PlusCircle className="size-3.5" />
            List Item
          </NavLink>
          {user && (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                <LayoutDashboard className="size-3.5" />
                Dashboard
              </NavLink>
              <NavLink to="/requests" className={linkClass}>
                <MessageSquare className="size-3.5" />
                Requests
              </NavLink>
            </>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 font-mono text-label uppercase text-white ring-1 ring-white/10 transition hover:bg-white/10"
              >
                <User className="size-3.5 text-cyan-glow" />
                <span className="max-w-[110px] truncate">
                  {profile?.full_name?.split(' ')[0] || 'Profile'}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-label uppercase text-regolith/75 ring-1 ring-white/10 transition hover:bg-rose-500/15 hover:text-rose-200"
              >
                <LogOut className="size-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-mono text-label uppercase text-regolith/85 ring-1 ring-white/15 transition hover:bg-white/5 hover:text-white"
              >
                <LogIn className="size-3.5" />
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-gradient-to-r from-cyan-glow to-electric px-4 py-2 font-mono text-label font-medium uppercase text-void shadow-[0_0_24px_rgba(56,189,248,0.3)] transition hover:brightness-110"
              >
                Join Campus
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="inline-flex items-center justify-center rounded-lg p-2 text-white ring-1 ring-white/15 md:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-nav"
          className="border-t border-white/10 bg-void/95 px-4 py-5 backdrop-blur-2xl md:hidden"
        >
          <div className="flex flex-col gap-3">
            <NavLink to="/explore" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-mono text-label uppercase text-white hover:bg-white/5">
              Explore Items
            </NavLink>
            <NavLink to="/add-item" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-mono text-label uppercase text-white hover:bg-white/5">
              List an Item
            </NavLink>
            {user ? (
              <>
                <NavLink to="/dashboard" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-mono text-label uppercase text-white hover:bg-white/5">
                  Dashboard
                </NavLink>
                <NavLink to="/requests" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-mono text-label uppercase text-white hover:bg-white/5">
                  Requests
                </NavLink>
                <NavLink to="/profile" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-mono text-label uppercase text-white hover:bg-white/5">
                  Profile
                </NavLink>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="mt-2 rounded-lg bg-rose-500/15 px-3 py-2.5 text-left font-mono text-label uppercase text-rose-200 ring-1 ring-rose-400/30"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-lg py-2.5 text-center font-mono text-label uppercase text-white ring-1 ring-white/15"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-cyan-glow py-2.5 text-center font-mono text-label font-medium uppercase text-void"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
