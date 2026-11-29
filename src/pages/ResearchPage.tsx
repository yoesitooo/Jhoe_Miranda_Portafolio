import { useMemo, useState, type CSSProperties } from 'react';
import { DocDialog } from '../components/Dialog';
import { Chips, Empty, SectionHead } from '../components/ui';
import type { ResearchItem, ResearchProfile, ResearchProfileType, ResearchType } from '../content/types';
import { useI18n } from '../i18n/LangProvider';
import type { StringKey } from '../i18n/strings';
import { getSection } from '../lib/sections';

const SECTION = getSection('/investigacion');
const TYPE_LABEL: Record<ResearchType, StringKey> = { ponencia: 'talk', articulo: 'article' };
const PROFILE_META: Record<ResearchProfileType, { name: string; badge: string }> = {
  scholar: { name: 'Google Scholar', badge: 'GS' },
  orcid: { name: 'ORCID', badge: 'iD' },
  cvlac: { name: 'CvLAC', badge: 'Cv' },
};
type Filter = 'all' | ResearchType;
const FILTERS: { key: Filter; label: StringKey }[] = [
  { key: 'all', label: 'filterAll' },
  { key: 'ponencia', label: 'filterTalks' },
  { key: 'articulo', label: 'filterArticles' },
];

interface OpenDoc {
  title: string;
  src: string;
}

function ResearchCard({ item, index, onRead }: { item: ResearchItem; index: number; onRead: (doc: OpenDoc) => void }) {
  const { t } = useI18n();
  const meta = [item.venue, item.location].filter(Boolean).join(' · ');
  const publication = item.url || (item.doi ? `https://doi.org/${item.doi}` : undefined);
  const hasActions = item.document_url || item.certificate_url || publication;

  return (
    <article className="research-card" style={{ '--i': index % 6 } as CSSProperties}>
      <div className="research-card__top">
        <span className="pill-mono">{t(TYPE_LABEL[item.type])}</span>
        {item.date && <span className="research-card__date">{item.date}</span>}
      </div>
      <h2 className="research-card__title">{item.title}</h2>
      {meta && <p className="research-card__meta">{meta}</p>}
      {item.authors && item.authors.length > 0 && <p className="research-card__authors">{item.authors.join(', ')}</p>}
      {item.description && <p className="research-card__desc">{item.description}</p>}
      <Chips tags={item.tags ?? []} />
      {hasActions && (
        <div className="research-card__actions">
          {item.document_url && (
            <>
              <button
                type="button"
                className="btn btn--primary btn--small"
                onClick={() => onRead({ title: item.title, src: item.document_url! })}
              >
                {t('read')}
              </button>
              <a className="btn btn--ghost btn--small" href={item.document_url} download>
                {t('download')}
              </a>
            </>
          )}
          {item.certificate_url && (
            <button
              type="button"
              className="btn btn--ghost btn--small"
              onClick={() => onRead({ title: t('certificateOf', { title: item.title }), src: item.certificate_url! })}
            >
              {t('certificate')}
            </button>
          )}
          {publication && (
            <a className="btn btn--ghost btn--small" href={publication} target="_blank" rel="noopener noreferrer">
              {item.doi && !item.url ? 'DOI' : t('publication')} <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      )}
    </article>
  );
}

function ProfileRow({ profile }: { profile: ResearchProfile }) {
  const { t } = useI18n();
  const { name, badge } = PROFILE_META[profile.type];
  const inner = (
    <>
      <span className="profile-row__badge" aria-hidden="true">
        {badge}
      </span>
      <span className="profile-row__text">
        <span className="profile-row__name">{name}</span>
        <span className="profile-row__label">{profile.url ? profile.label || t('viewProfile') : t('notLinked')}</span>
      </span>
      {profile.url && (
        <span className="profile-row__arrow" aria-hidden="true">
          ↗
        </span>
      )}
    </>
  );
  return profile.url ? (
    <a className="profile-row" href={profile.url} target="_blank" rel="noopener noreferrer">
      {inner}
    </a>
  ) : (
    <div className="profile-row is-empty">{inner}</div>
  );
}

export function ResearchPage() {
  const { t, content } = useI18n();
  const { research, researchProfiles } = content;
  const [filter, setFilter] = useState<Filter>('all');
  const [doc, setDoc] = useState<OpenDoc | null>(null);
  const count = (f: Filter) => (f === 'all' ? research.length : research.filter((r) => r.type === f).length);
  const visible = useMemo(() => (filter === 'all' ? research : research.filter((r) => r.type === filter)), [filter, research]);

  return (
    <div className="container">
      <SectionHead
        section={SECTION}
        actions={
          <div className="chips" role="group" aria-label={t('filterResearch')}>
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`chip${f.key === filter ? ' is-on' : ''}`}
                aria-pressed={f.key === filter}
                onClick={() => setFilter(f.key)}
              >
                {t(f.label)} · {count(f.key)}
              </button>
            ))}
          </div>
        }
      />
      <div className="research">
        <aside className="research__aside" aria-labelledby="academic-profiles">
          <h2 className="research__aside-title" id="academic-profiles">
            {t('academicProfiles')}
          </h2>
          <div className="profile-rows">
            {researchProfiles.map((p) => (
              <ProfileRow key={p.type} profile={p} />
            ))}
          </div>
        </aside>
        {visible.length ? (
          <div className="research-grid" key={filter}>
            {visible.map((item, i) => (
              <ResearchCard key={item.id} item={item} index={i} onRead={setDoc} />
            ))}
          </div>
        ) : (
          <Empty>
            {t(filter === 'ponencia' ? 'emptyTalks' : filter === 'articulo' ? 'emptyArticles' : 'emptyResearch')}
          </Empty>
        )}
      </div>
      {doc && <DocDialog key={doc.src} title={doc.title} src={doc.src} onClose={() => setDoc(null)} />}
    </div>
  );
}
