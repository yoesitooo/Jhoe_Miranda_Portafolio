import { Link } from 'react-router-dom';
import { version } from '../../package.json';
import type { SocialType } from '../content/types';
import { useI18n } from '../i18n/LangProvider';
import { SECTIONS } from '../lib/sections';

export function Footer() {
  const { t, section, content } = useI18n();
  const { author, projects } = content;
  const socialNames: Record<SocialType, string> = {
    github: 'GitHub',
    twitter: 'X',
    linkedin: 'LinkedIn',
    instagram: 'Instagram',
    facebook: 'Facebook',
    mail: t('email'),
    web: 'Web',
  };
  const liveProjects = projects.filter((p) => p.live_url).slice(0, 5);

  return (
    <footer className="footer">
      <div className="footer__grid container">
        <div className="footer__brand">
          <img src={author.avatar} alt="" width={96} height={96} loading="lazy" />
          <p className="footer__name">{author.name}</p>
          <p className="footer__tagline">{author.bio}.</p>
        </div>
        <div>
          <h2>{t('footerNav')}</h2>
          <Link to="/">{t('home')}</Link>
          {SECTIONS.map((s) => (
            <Link key={s.path} to={s.path}>
              {section(s).label}
            </Link>
          ))}
        </div>
        <div>
          <h2>{t('footerProjects')}</h2>
          {liveProjects.map((p) => (
            <a key={p.id} href={p.live_url} target="_blank" rel="noopener noreferrer">
              {p.title}
            </a>
          ))}
        </div>
        <div>
          <h2>{t('footerSocial')}</h2>
          {author.socials.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">
              {socialNames[s.type] ?? s.label}
            </a>
          ))}
        </div>
      </div>
      <div className="footer__bottom container">
        <span>
          © {new Date().getFullYear()} {author.name}
        </span>
        <span>
          v{version} · @{author.username}
        </span>
      </div>
    </footer>
  );
}
