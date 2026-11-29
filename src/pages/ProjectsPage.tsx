import { useState } from 'react';
import { ProjectCard, ProjectDialog } from '../components/Projects';
import { Empty, SectionHead } from '../components/ui';
import type { Project } from '../content/types';
import { useI18n } from '../i18n/LangProvider';
import { getSection } from '../lib/sections';

const SECTION = getSection('/proyectos');

export function ProjectsPage() {
  const { t, content } = useI18n();
  const [open, setOpen] = useState<Project | null>(null);

  return (
    <div className="container">
      <SectionHead section={SECTION} />
      {content.projects.length ? (
        <div className="project-grid">
          {content.projects.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} onOpen={() => setOpen(p)} />
          ))}
        </div>
      ) : (
        <Empty>{t('emptyProjects')}</Empty>
      )}
      {open && <ProjectDialog project={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
