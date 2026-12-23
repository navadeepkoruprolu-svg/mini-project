import {Link, Navigate, useLocation} from 'react-router-dom';
import type {ReactNode} from 'react';
import {Database, Lock} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {LoadingSpinner} from './LoadingSpinner';

export function ProtectedRoute({children}: {children: ReactNode}) {
  const {user, loading, isConfigured} = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 pt-28 pb-16">
        <LoadingSpinner label="Checking campus session..." />
      </div>
    );
  }

  if (!isConfigured) {
    return (
      <div className="mx-auto max-w-2xl px-4 pt-28 pb-20">
        <div className="glass-panel rounded-2xl p-8 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
            <Database className="size-6" />
          </div>
          <h1 className="mt-5 font-display text-xl text-white uppercase">
            Connect Firebase to Unlock This Page
          </h1>
          <p className="mt-3 text-body text-regolith/75">
            This protected route requires real student authentication. Add your{' '}
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-cyan-glow">
              VITE_FIREBASE_*
            </code>{' '}
            variables to your <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs">.env</code>{' '}
            file following <code className="font-mono text-xs">FIREBASE_SETUP.md</code>.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/explore"
              className="rounded-xl bg-cyan-glow px-5 py-2.5 font-mono text-label font-medium uppercase text-void"
            >
              Browse Sample Catalog
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 font-mono text-label uppercase text-white ring-1 ring-white/15"
            >
              <Lock className="size-3.5" />
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{from: location.pathname}} replace />;
  }

  return <>{children}</>;
}
