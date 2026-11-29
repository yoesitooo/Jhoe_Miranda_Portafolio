import type { CSSProperties } from 'react';
import { Chips, Empty, SectionHead } from '../components/ui';
import type { Job } from '../content/types';
import { useI18n } from '../i18n/LangProvider';
import { getSection } from '../lib/sections';

const SECTION = getSection('/experiencia');

function dateRange(start: string | undefined, end: string | undefined, present: string): string {
  if (!start && !end) return '';
  return [start, end || present].filter(Boolean).join(' — ');
}

function JobPost({ job, index }: { job: Job; index: number }) {
  const { t } = useI18n();
  const meta = [dateRange(job.start, job.end, t('present')), job.location].filter(Boolean).join(' · ');
  return (
    <article className="post" style={{ '--i': index % 6 } as CSSProperties}>
      {meta && <p className="post__meta">{meta}</p>}
      <h2 className="post__title">{job.role}</h2>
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
      <div className="post__body">
        {job.content?.map((p) => <p key={p}>{p}</p>)}
        {job.highlights && job.highlights.length > 0 && (
          <ul className="post__list">
            {job.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        )}
      </div>
      <Chips tags={job.tags ?? []} />
    </article>
  );
}

export function ExperiencePage() {
  const { t, content } = useI18n();
  const { experience } = content;
  return (
    <div className="container container--narrow">
      <SectionHead section={SECTION} />
      {experience.length ? (
        experience.map((job, i) => <JobPost key={`${job.role}-${job.company ?? ''}-${job.start ?? i}`} job={job} index={i} />)
      ) : (
        <Empty>{t('emptyExperience')}</Empty>
      )}
    </div>
  );
}
