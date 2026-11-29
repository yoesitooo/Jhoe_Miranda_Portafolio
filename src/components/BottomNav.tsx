import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n/LangProvider';
import { SECTIONS } from '../lib/sections';
import { Icon } from './Icon';

const activeClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'is-active' : undefined);

/** Mobile tab bar (≤880px). Scrolls horizontally and keeps the active tab in view. */
export function BottomNav() {
  const { t, section } = useI18n();
  const { pathname } = useLocation();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    ref.current?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [pathname]);

  return (
    <nav className="bottom-nav" ref={ref} aria-label={t('navMobile')}>
      <NavLink to="/" end className={activeClass}>
        <Icon name="home" size={20} />
        <span>{t('home')}</span>
      </NavLink>
      {SECTIONS.map((s) => (
        <NavLink key={s.path} to={s.path} className={activeClass}>
          <Icon name={s.icon} size={20} />
          <span>{section(s).label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
