import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ProjectCard, ProjectDialog } from '../components/Projects';
import { Empty, SectionHead } from '../components/ui';
import type { ProjectArea } from '../content/types';
import { useI18n } from '../i18n/LangProvider';
import type { StringKey } from '../i18n/strings';
import { getSection } from '../lib/sections';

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
  const { t, content } = useI18n();
  const { projects } = content;
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>('all');

  const open = projectId ? projects.find((p) => p.id === projectId) : undefined;
  const count = (f: Filter) => (f === 'all' ? projects.length : projects.filter((p) => p.areas.includes(f)).length);
  const visible = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.areas.includes(filter))),
    [filter, projects],
  );

  // Unknown project in the URL → back to the grid.
  if (projectId && !open) return <Navigate to="/proyectos" replace />;

  return (
    <div className="container">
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
                {t(f.label)} · {count(f.key)}
              </button>
            ))}
          </div>
        }
      />
      {visible.length ? (
        // keyed by filter so the staggered entrance replays when the filter changes
        <div className="project-grid" key={filter}>
          {visible.map((p, i) => (
            <ProjectCard
              key={p.id}
              project={p}
              index={i}
              onOpen={() => navigate(`/proyectos/${p.id}`)}
            />
          ))}
        </div>
      ) : (
        <Empty>{t('emptyProjects')}</Empty>
      )}
      {open && (
        <ProjectDialog key={open.id} project={open} onClose={() => navigate('/proyectos')} />
      )}
    </div>
  );
}
