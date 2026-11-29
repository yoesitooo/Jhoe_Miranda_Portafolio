import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { author } from '../content/data';
import { BottomNav } from './BottomNav';
import { EdgeGlow } from './EdgeGlow';
import { Flashlight } from './Flashlight';
import { Footer } from './Footer';
import { Nav } from './Nav';

export function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <EdgeGlow color={author.author_theme} />
      <Flashlight />
      <Nav />
      {/* keyed by path so the page entrance animation replays on every navigation */}
      <main key={pathname} className={pathname === '/' ? 'page page--home' : 'page'}>
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
    </>
  );
}
