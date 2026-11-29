import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { TagCarousel } from '../components/TagCarousel';
import { useI18n } from '../i18n/LangProvider';
import { useTilt } from '../lib/hooks';
import { SECTIONS, sectionIndex, type Section, type SectionPath } from '../lib/sections';

function ExploreCard({ section, index, count }: { section: Section; index: number; count: string }) {
  const tilt = useTilt(6, 8);
  const { t, section: copy } = useI18n();
  return (
    <Link className="explore-card" to={section.path} style={{ '--i': index } as CSSProperties} {...tilt}>
      <span className="explore-card__top">
        <span className="explore-card__icon">
          <Icon name={section.icon} size={18} />
        </span>
        <span className="explore-card__index">{sectionIndex(section)}</span>
      </span>
      <span className="explore-card__title">{copy(section).label}</span>
      <span className="explore-card__meta">{count}</span>
      <span className="explore-card__cta">
        {t('open')} <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}

export function Home() {
  const { t, content } = useI18n();
  const { author, projects, experience, certificates, education, research, stack } = content;

  const counts: Record<SectionPath, string> = {
    '/proyectos': t('countProjects', { n: projects.length }),
    '/experiencia': t('countRoles', { n: experience.length }),
    '/certificados': t('countCertificates', { n: certificates.length }),
    '/educacion': t('countEducation', { n: education.length }),
    '/investigacion': t('countWorks', { n: research.length }),
    '/contacto': t('countChannels', { n: author.socials.length }),
  };
  const github = author.socials.find((s) => s.type === 'github')?.url;
  const linkedin = author.socials.find((s) => s.type === 'linkedin')?.url;

  return (
    <>
      <title>{`${author.name} — ${author.bio}`}</title>

      <section className="screen screen--hero">
        <div className="container">
          <div className="author-hero">
            <img
              className="author-hero__avatar"
              src={author.avatar}
              alt={t('photoOf', { name: author.name })}
              width={220}
              height={220}
            />
            <div className="author-hero__body">
              <p className="hero__eyebrow">{t('eyebrow')}</p>
              <h1 className="author-hero__name">{author.name}</h1>
              <p className="author-hero__user">@{author.username}</p>
              <p className="author-hero__bio">{author.bio}</p>
              <div className="hero__actions">
                <Link className="btn btn--primary" to="/proyectos">
                  {t('viewProjects')} <span aria-hidden="true">→</span>
                </Link>
                {author.cv_url && (
                  <a className="btn btn--ghost" href={author.cv_url} target="_blank" rel="noopener noreferrer">
                    <Icon name="file" size={14} /> {t('downloadCv')}
                  </a>
                )}
                {github && (
                  <a className="btn btn--ghost" href={github} target="_blank" rel="noopener noreferrer">
                    GitHub <span aria-hidden="true">↗</span>
                  </a>
                )}
                {linkedin && (
                  <a className="btn btn--ghost" href={linkedin} target="_blank" rel="noopener noreferrer">
                    LinkedIn <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="author-block">
            <p className="section__label">{t('about')}</p>
            <h2 className="section__title">
              {t('aboutTitleA')}
              <em>{t('aboutTitleB')}</em>
            </h2>
            <div className="description-block">{author.description}</div>
          </div>
        </div>
      </section>

      <section className="section section--bleed">
        <div className="container section__head--center">
          <p className="section__label">{t('stackLabel')}</p>
          <h2 className="section__title">{t('stackTitle')}</h2>
        </div>
        <TagCarousel items={stack} />
      </section>

      <section className="section">
        <div className="container">
          <div className="section__head">
            <div>
              <p className="section__label">{t('explore')}</p>
              <h2 className="section__title">{t('exploreTitle')}</h2>
            </div>
          </div>
          <div className="explore-grid">
            {SECTIONS.map((s, i) => (
              <ExploreCard key={s.path} section={s} index={i} count={counts[s.path]} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
