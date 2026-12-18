import { useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ProjectCard, ProjectDialog } from '../components/Projects';
import { Empty, SectionHead } from '../components/ui';
import type { ProjectArea } from '../content/types';
import { useI18n } from '../i18n/LangProvider';
import type { StringKey } from '../i18n/strings';
import { getSection } from '../lib/sections';
import { useMotion } from '../motion/useMotion';
import './projects.css';

const SECTION = getSection('/proyectos');

type Filter = 'all' | ProjectArea;
const FILTERS: { key: Filter; label: StringKey }[] = [
  { key: 'all', label: 'filterAll' },
  { key: 'fullstack', label: 'areaFullstack' },
  { key: 'ai', label: 'areaAi' },
  { key: 'backend', label: 'areaBackend' },
  { key: 'web', label: 'areaWeb' },
];

export function ProjectsPage() {
  const { t, content, lang } = useI18n();
  const { projects } = content;
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [filter, setFilter] = useState<Filter>('all');
  const root = useMotion('catalog', filter);

  const open = projectId ? projects.find((p) => p.id === projectId) : undefined;
  const count = (f: Filter) => (f === 'all' ? projects.length : projects.filter((p) => p.areas.includes(f)).length);
  const visible = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.areas.includes(filter))),
    [filter, projects],
  );

  // Unknown project in the URL → back to the grid.
  if (projectId && !open) return <Navigate to="/proyectos" replace />;

  return (
    <div ref={root} className="container catalog">
      <SectionHead
        section={SECTION}
        docTitle={open?.title}
        actions={
          <div className="chips" role="group" aria-label={t('filterProjects')}>
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`chip${f.key === filter ? ' is-on' : ''}`}
                aria-pressed={f.key === filter}
                onClick={() => setFilter(f.key)}
              >
                {t(f.label)} <sup>{count(f.key)}</sup>
              </button>
            ))}
          </div>
        }
      />
      <p className="catalog-status" role="status">
        {visible.length} {lang === 'es' ? 'de' : 'of'} {projects.length} {lang === 'es' ? 'proyectos' : 'projects'}
      </p>
      {visible.length ? (
        <div className="project-grid" key={filter}>
          {visible.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              index={projects.indexOf(p)}
            />
          ))}
        </div>
      ) : (
        <Empty>{t('emptyProjects')}</Empty>
      )}
      {open && (
        <ProjectDialog key={open.id} project={open} onClose={() => {
          if (state?.fromCatalog || state?.fromSelection) navigate(-1);
          else navigate('/proyectos', { replace: true });
        }} />
      )}
    </div>
  );
}
