import { useEffect, type CSSProperties } from 'react';
import { useLocation } from 'react-router-dom';
import { Chips, Empty, SectionHead } from '../components/ui';
import type { Job } from '../content/types';
import { useI18n } from '../i18n/LangProvider';
import { getSection } from '../lib/sections';
import { jobDate } from './jobDate';
import './experience.css';

const SECTION = getSection('/experiencia');

function dateRange(start: string | undefined, end: string | undefined, present: string): string {
  if (!start && !end) return '';
  return [start, end || present].filter(Boolean).join(' — ');
}

function JobPost({ job, index }: { job: Job; index: number }) {
  const { t, lang } = useI18n();
  const meta = [dateRange(jobDate(job.start, lang), jobDate(job.end, lang), t('present')), job.location].filter(Boolean).join(' · ');
  return (
    <article className="post" id={`role-${index + 1}`} tabIndex={-1} aria-labelledby={`job-title-${index}`} style={{ '--i': index % 6 } as CSSProperties}>
      <header>
        {meta && <p className="post__meta">{meta}</p>}
        <h2 className="post__title" id={`job-title-${index}`}>{job.role}</h2>
        {job.company && (
          <p className="post__sub">
            {t('at')}{' '}
            {job.company_url ? (
              <a href={job.company_url} target="_blank" rel="noopener noreferrer">
                {job.company}
              </a>
            ) : (
              job.company
            )}
          </p>
        )}
      </header>
      <div className="post__body">
        {job.content?.map((p) => <p key={p}>{p}</p>)}
        {job.highlights && job.highlights.length > 0 && (
          <ul className="post__list">
            {job.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        )}
        <Chips tags={job.tags ?? []} />
      </div>
    </article>
  );
}

export function ExperiencePage() {
  const { t, content } = useI18n();
  const { experience } = content;
  const { hash } = useLocation();
  useEffect(() => {
    if (!/^#role-\d+$/.test(hash)) return;
    const post = document.getElementById(hash.slice(1));
    post?.focus({ preventScroll: true });
    post?.scrollIntoView({ block: 'start' });
  }, [hash]);
  return (
    <div className="container career">
      <SectionHead section={SECTION} />
      {experience.length ? (
        experience.map((job, i) => <JobPost key={`${job.role}-${job.company ?? ''}-${job.start ?? i}`} job={job} index={i} />)
      ) : (
        <Empty>{t('emptyExperience')}</Empty>
      )}
    </div>
  );
}
