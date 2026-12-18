import { useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ModeProvider, useMode } from './Mode';
import { Footer } from './Footer';
import { Nav } from './Nav';

export function Layout() {
  return <ModeProvider><Shell /></ModeProvider>;
}

function Shell() {
  const { mode } = useMode();
  const { pathname, key } = useLocation();
  const selection = useRef<{ key: string; href: string; y: number } | null>(null);
  // Only the first segment counts as "the page": opening /proyectos/<id> must not
  // remount the projects grid or scroll to the top.
  const page = pathname.split('/')[1] ?? '';
  const previousPage = useRef(page);

  useLayoutEffect(() => {
    const changed = previousPage.current !== page;
    previousPage.current = page;
    const previous = selection.current;
    if (previous && previous.key === key) {
      const link = Array.from(document.querySelectorAll<HTMLAnchorElement>('.folio-case'))
        .find(item => item.href === previous.href);
      link?.focus({ preventScroll: true });
      window.scrollTo(0, previous.y);
      return;
    }
    window.scrollTo(0, 0);
    // Announce the destination after SPA navigation, never on first load or over a dialog.
    if (changed && !document.querySelector('dialog[open]')) {
      document.getElementById('content')?.focus({ preventScroll: true });
    }
  }, [page, page === '' ? key : null]);

  return (
    <div className="portfolio" data-mode={mode}>
      <Nav />
      <main id="content" tabIndex={-1} key={page} className={page === '' ? 'page page--home' : 'page'}
        onClickCapture={event => {
          const link = (event.target as Element).closest<HTMLAnchorElement>('.folio-case');
          if (link) selection.current = { key, href: link.href, y: window.scrollY };
        }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
