import type { CSSProperties, KeyboardEvent } from 'react';
import { author } from '../content/data';
import type { Project } from '../content/types';
import { useI18n } from '../i18n/LangProvider';
import { useTilt } from '../lib/hooks';
import { Dialog } from './Dialog';
import { Icon } from './Icon';
import { Chips } from './ui';

/** Enter/Space on a role="button" card. */
export function activateOnKey(open: () => void) {
  return (e: KeyboardEvent<HTMLElement>) => {
    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      open();
    }
  };
}

/** `/uploads/x.webp` → `/uploads/x-640.webp`, the card-sized version. */
const thumbOf = (src: string) => src.replace(/\.webp$/, '-640.webp');

/**
 * Card cover: the 640px thumbnail where it is enough, the full image on wide or
 * high-density screens. Falls back to the full image if there is no thumbnail.
 */
function CoverImage({ src }: { src: string }) {
  const thumb = thumbOf(src);
  if (thumb === src) return <img src={src} alt="" loading="lazy" decoding="async" />;
  return (
    <img
      src={thumb}
      srcSet={`${thumb} 640w, ${src} 1280w`}
      sizes="(max-width: 880px) calc(100vw - 72px), 400px"
      alt=""
      loading="lazy"
      decoding="async"
      onError={(e) => {
        const img = e.currentTarget;
        if (img.src.endsWith(src)) return;
        img.srcset = '';
        img.src = src;
      }}
    />
  );
}

export function ProjectCard({ project, index, onOpen }: { project: Project; index: number; onOpen: () => void }) {
  const tilt = useTilt();
  const { t } = useI18n();
  const isRepo = project.type === 'repo';
  const href = project.live_url || project.repo_url || (isRepo ? author.github_url : undefined);

  return (
    <article
      className="project-card"
      style={{ '--i': index % 6 } as CSSProperties}
      role="button"
      tabIndex={0}
      aria-label={t('viewSummary', { title: project.title })}
      onClick={onOpen}
      onKeyDown={activateOnKey(onOpen)}
      {...tilt}
    >
      <div className="project-card__cover">
        {project.image ? <CoverImage src={project.image} /> : <span>{project.id}</span>}
      </div>
      <div className="project-card__head">
        <h2 className="project-card__title">{project.title}</h2>
        <span className="pill-mono">{project.category}</span>
      </div>
      <div className="project-card__foot">
        <div className="project-card__meta">
          <Chips tags={project.tags} max={3} />
        </div>
        {href && (
          <a
            className="project-card__link"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t(isRepo ? 'viewOnGithub' : 'viewLive')}: ${project.title}`}
            onClick={(e) => e.stopPropagation()}
          >
            <Icon name={isRepo ? 'github' : 'arrowUpRight'} size={14} />
          </a>
        )}
      </div>
    </article>
  );
}

export function ProjectDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Dialog
      title={project.title}
      className="doc-dialog project-dialog"
      onClose={onClose}
      barExtra={<span className="pill-mono">{project.category}</span>}
    >
      <div className="project-dialog__body">
        {project.image && (
          <div className="project-dialog__cover">
            <img src={project.image} alt="" decoding="async" />
          </div>
        )}
        <p className="project-dialog__summary">{project.summary || project.description}</p>
        {Boolean(project.role || project.year || project.highlights?.length) && (
          <dl className="cred-dialog__list">
            {project.role && (
              <div>
                <dt>{t('role')}</dt>
                <dd>{project.role}</dd>
              </div>
            )}
            {project.year && (
              <div>
                <dt>{t('year')}</dt>
                <dd>{project.year}</dd>
              </div>
            )}
            {project.highlights && project.highlights.length > 0 && (
              <div>
                <dt>{t('highlights')}</dt>
                <dd>
                  <ul className="post__list project-dialog__highlights">
                    {project.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        )}
        <Chips tags={project.tags} />
        <div className="project-dialog__actions">
          {project.live_url && (
            <a className="btn btn--primary btn--small" href={project.live_url} target="_blank" rel="noopener noreferrer">
              {t('viewLive')} <span aria-hidden="true">↗</span>
            </a>
          )}
          {project.repo_url && (
            <a className="btn btn--ghost btn--small" href={project.repo_url} target="_blank" rel="noopener noreferrer">
              {t('repository')} <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </Dialog>
  );
}
