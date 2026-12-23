import {useEffect, type ReactNode} from 'react';
import {useLocation} from 'react-router-dom';
import {Footer} from '../components/Footer';
import {Navbar} from '../components/Navbar';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {startScroll} from '../lib/scroll';

export function MainLayout({children}: {children: ReactNode}) {
  const reduced = useReducedMotion();
  const {pathname} = useLocation();

  useEffect(() => {
    return startScroll(reduced);
  }, [reduced]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-void text-regolith">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
