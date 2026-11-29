import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { author } from '../content/data';
import { useI18n } from '../i18n/LangProvider';
import type { Lang } from '../i18n/strings';
import { useScrolled } from '../lib/hooks';
import { SECTIONS } from '../lib/sections';

const LANGS: Lang[] = ['en', 'es'];
const linkClass = ({ isActive }: { isActive: boolean }) => `nav__link${isActive ? ' is-active' : ''}`;

/** Floating glass nav with a liquid pill that slides to the hovered/active link. */
export function Nav() {
  const { t, lang, setLang, section } = useI18n();
  const { pathname } = useLocation();
  const condensed = useScrolled(40);
  const linksRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  const movePill = useCallback((target: Element | null) => {
    const links = linksRef.current;
    const pill = pillRef.current;
    if (!links || !pill) return;
    const rect = target?.getBoundingClientRect();
    if (!rect || !rect.width) {
      pill.classList.remove('is-ready');
      return;
    }
    const base = links.getBoundingClientRect();
    pill.style.transform = `translate3d(${rect.left - base.left}px, ${rect.top - base.top}px, 0)`;
    pill.style.width = `${rect.width}px`;
    pill.style.height = `${rect.height}px`;
    pill.classList.add('is-ready');
  }, []);

  const resetPill = useCallback(() => {
    movePill(linksRef.current?.querySelector('.is-active') ?? null);
  }, [movePill]);

  useLayoutEffect(resetPill, [pathname, lang, resetPill]);

  useEffect(() => {
    const links = linksRef.current;
    if (!links) return;
    const observer = new ResizeObserver(() => {
      if (!links.matches(':hover')) resetPill();
    });
    observer.observe(links);
    return () => observer.disconnect();
  }, [resetPill]);

  return (
    <header className={`nav${condensed ? ' is-condensed' : ''}`}>
      <Link className="nav__brand" to="/" aria-label={t('homeAria', { name: author.name })}>
        <img src={author.avatar} alt="" width={36} height={36} />
        <span>{author.name}</span>
      </Link>

      <nav className="nav__links" ref={linksRef} aria-label={t('navMain')} onMouseLeave={resetPill} onBlur={resetPill}>
        <span className="nav__pill" ref={pillRef} aria-hidden="true" />
        <NavLink
          to="/"
          end
          className={linkClass}
          onMouseEnter={(e) => movePill(e.currentTarget)}
          onFocus={(e) => movePill(e.currentTarget)}
        >
          {t('home')}
        </NavLink>
        {SECTIONS.map((s) => (
          <NavLink
            key={s.path}
            to={s.path}
            className={linkClass}
            onMouseEnter={(e) => movePill(e.currentTarget)}
            onFocus={(e) => movePill(e.currentTarget)}
          >
            {section(s).label}
          </NavLink>
        ))}
      </nav>

      <div className="lang-switch" role="group" aria-label={t('language')}>
        {LANGS.map((l) => (
          <button
            key={l}
            type="button"
            className={`lang-switch__btn${l === lang ? ' is-on' : ''}`}
            aria-pressed={l === lang}
            onClick={() => setLang(l)}
          >
            {l.toUpperCase()}
          </button>
        ))}
      </div>
    </header>
  );
}
