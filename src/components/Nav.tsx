import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useI18n } from '../i18n/LangProvider';
import { SECTIONS } from '../lib/sections';
import { Dialog } from './Dialog';
import { useMode } from './Mode';
import './nav.css';

const labels = {
  en: { skip: 'Skip to content', mode: 'Navigation mode', experience: 'Experience', professional: 'Professional', index: 'Index' },
  es: { skip: 'Saltar al contenido', mode: 'Modo de navegación', experience: 'Experiencia', professional: 'Profesional', index: 'Índice' },
};

export function Nav() {
  const { t, lang, setLang, section, content: { author } } = useI18n();
  const { mode, setMode } = useMode();
  const copy = labels[lang];
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  // Links close synchronously. A delayed route effect can close a newly opened index.
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener('popstate', close);
    return () => window.removeEventListener('popstate', close);
  }, []);
  const links = [{ path: '/', label: t('home') }, ...SECTIONS.map(s => ({ path: s.path, label: section(s).label }))];

  return (
    <header className="container mast">
      <a className="mast-skip" href="#content">{copy.skip}</a>
      <Link className="mast-brand" to="/" aria-label={`Systems / In Motion · ${t('homeAria', { name: author.name })}`}>
        <svg width="34" height="22" viewBox="0 0 36 22" fill="currentColor" aria-hidden="true">
          <path d="M0 0h6v22H0zM11 0h6v22h-6zM22 22l8-22h6l-8 22z" />
        </svg>
        SYSTEMS / IN MOTION
      </Link>
      <fieldset className="mast-modes">
        <legend className="mast-hidden">{copy.mode}</legend>
        {(['experience', 'professional'] as const).map(value => (
          <label key={value}>
            <input type="radio" name="portfolio.mode" value={value} checked={mode === value} onChange={() => setMode(value)} />
            <span>{copy[value]}</span>
          </label>
        ))}
      </fieldset>
      <div className="mast-tools">
        <div className="mast-lang" role="group" aria-label={t('language')}>
          {(['en', 'es'] as const).map(code => (
            <button key={code} type="button" lang={code} aria-label={code === 'en' ? 'English' : 'Español'}
              aria-pressed={code === lang} onClick={() => setLang(code)}>
              {code.toUpperCase()}
            </button>
          ))}
        </div>
        {author.cv_url && (
          <a href={author.cv_url} download aria-label={`${t('download')} CV (${lang.toUpperCase()})`}>
            CV
            <svg width="15" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M8 1v10m-4-4 4 4 4-4M2 11v4h12v-4" />
            </svg>
          </a>
        )}
        <button type="button" ref={toggle} className="mast-toggle" aria-label={copy.index}
          aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
          {copy.index}
          <svg width="23" height="12" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M0 2h23M0 10h23" />
          </svg>
        </button>
      </div>
      {open && (
        <Dialog title={copy.index} className="doc-dialog mast-index" onClose={() => {
          setOpen(false);
          requestAnimationFrame(() => toggle.current?.focus());
        }}>
          <nav aria-label={t('navMain')}>
            {links.map(({ path, label }, i) => (
              <NavLink to={path} key={path} onClick={() => setOpen(false)}>
                <small aria-hidden="true">0{i}</small>{label}<span aria-hidden="true">↗</span>
              </NavLink>
            ))}
          </nav>
        </Dialog>
      )}
    </header>
  );
}
