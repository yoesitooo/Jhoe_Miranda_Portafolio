import type { CSSProperties, ReactNode } from 'react';
import { author } from '../content/data';
import type { Social } from '../content/types';
import { useI18n } from '../i18n/LangProvider';
import { sectionIndex, type Section } from '../lib/sections';
import { Icon } from './Icon';

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}

/** Small tag chips; shows "+N" when there are more than `max`. */
export function Chips({ tags, max = Infinity }: { tags: string[]; max?: number }) {
  if (!tags.length) return null;
  const shown = tags.slice(0, max);
  const rest = tags.length - shown.length;
  return (
    <div className="chips">
      {shown.map((tag) => (
        <span key={tag} className="chip chip--small">
          {tag}
        </span>
      ))}
      {rest > 0 && <span className="chip chip--small">+{rest}</span>}
    </div>
  );
}

/** Page header: "/ slug · 00N" + big title, with optional actions on the right. */
export function SectionHead({
  section,
  actions,
  docTitle,
}: {
  section: Section;
  actions?: ReactNode;
  /** Overrides the browser tab title (e.g. when a project dialog is open). */
  docTitle?: string;
}) {
  const copy = useI18n().section(section);
  return (
    <header className="section__head">
      <title>{`${docTitle ?? copy.label} — ${author.name}`}</title>
      <div>
        <p className="section__label">
          / {copy.slug} · {sectionIndex(section)}
        </p>
        <h1 className="section__title">{copy.title}</h1>
      </div>
      {actions}
    </header>
  );
}

export function SocialRow({ social, index }: { social: Social; index: number }) {
  return (
    <a
      className="social-row"
      style={{ '--i': index } as CSSProperties}
      href={social.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className="social-row__icon">
        <Icon name={social.type} />
      </span>
      <span className="social-row__text">
        <span className="social-row__type">{social.type}</span>
        <span className="social-row__label">{social.label}</span>
      </span>
      <span className="social-row__arrow" aria-hidden="true">
        ↗
      </span>
    </a>
  );
}
