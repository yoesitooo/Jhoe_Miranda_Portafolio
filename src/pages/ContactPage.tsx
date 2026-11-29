import { Link } from 'react-router-dom';
import { SocialRow } from '../components/ui';
import { useI18n } from '../i18n/LangProvider';
import { getSection, sectionIndex } from '../lib/sections';

const SECTION = getSection('/contacto');

export function ContactPage() {
  const { content, section } = useI18n();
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
