import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { SocialRow } from '../components/ui';
import { useI18n } from '../i18n/LangProvider';
import { getSection, sectionIndex } from '../lib/sections';

const SECTION = getSection('/contacto');

export function ContactPage() {
  const { t, content, section } = useI18n();
  const { author } = content;
  const copy = section(SECTION);
  return (
    <div className="container">
      <title>{`${copy.label} — ${author.name}`}</title>
      <div className="contact">
        <p className="section__label">
          / {copy.slug} · {sectionIndex(SECTION)}
        </p>
        <h1 className="contact__title">{author.contact?.title ?? copy.title}</h1>
        {author.contact?.text && <p className="contact__text">{author.contact.text}</p>}
        <div className="social-rows">
          {author.socials.map((s, i) => (
            <SocialRow key={s.url} social={s} index={i} />
          ))}
          {author.cv_url && (
            <a
              className="social-row"
              style={{ '--i': author.socials.length } as CSSProperties}
              href={author.cv_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="social-row__icon">
                <Icon name="file" />
              </span>
              <span className="social-row__text">
                <span className="social-row__type">cv · pdf</span>
                <span className="social-row__label">{t('downloadCv')}</span>
              </span>
              <span className="social-row__arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  const { t, content } = useI18n();
  return (
    <div className="container">
      <title>{`404 — ${content.author.name}`}</title>
      <div className="contact">
        <p className="section__label">/ 404</p>
        <h1 className="contact__title">{t('notFoundTitle')}</h1>
        <p className="contact__text">{t('notFoundText')}</p>
        <Link className="btn btn--primary" to="/">
          {t('backHome')} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
