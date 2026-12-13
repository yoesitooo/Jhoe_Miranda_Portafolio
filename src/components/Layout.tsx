import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ModeProvider, useMode } from './Mode';
import { Footer } from './Footer';
import { Nav } from './Nav';

export function Layout() {
  return <ModeProvider><Shell /></ModeProvider>;
}

function Shell() {
  const { mode } = useMode();
  const { pathname } = useLocation();
  // Only the first segment counts as "the page": opening /proyectos/<id> must not
  // remount the projects grid or scroll to the top.
  const page = pathname.split('/')[1] ?? '';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  return (
    <div className="portfolio" data-mode={mode}>
      <Nav />
      <main id="content" tabIndex={-1} key={page} className={page === '' ? 'page page--home' : 'page'}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
