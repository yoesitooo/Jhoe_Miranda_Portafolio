import type { IconName } from '../components/Icon';
import type { Lang } from '../i18n/strings';

export type SectionPath =
  | '/proyectos'
  | '/experiencia'
  | '/certificados'
  | '/educacion'
  | '/investigacion'
  | '/contacto';

export interface Section {
  path: SectionPath;
  icon: IconName;
}

export interface SectionCopy {
  label: string;
  slug: string;
  title: string;
}

export const SECTIONS: Section[] = [
  { path: '/proyectos', icon: 'projects' },
  { path: '/experiencia', icon: 'briefcase' },
  { path: '/certificados', icon: 'award' },
  { path: '/educacion', icon: 'cap' },
  { path: '/investigacion', icon: 'flask' },
  { path: '/contacto', icon: 'mail' },
];

export const SECTION_COPY: Record<Lang, Record<SectionPath, SectionCopy>> = {
  en: {
    '/proyectos': { label: 'Projects', slug: 'projects', title: "Things I've built." },
    '/experiencia': { label: 'Experience', slug: 'experience', title: "Where I've worked." },
    '/certificados': { label: 'Certificates', slug: 'certificates', title: 'Certifications.' },
    '/educacion': { label: 'Education', slug: 'education', title: "What I'm still learning." },
    '/investigacion': { label: 'Research', slug: 'research', title: 'Research.' },
    '/contacto': { label: 'Contact', slug: 'contact', title: "Let's talk?" },
  },
  es: {
    '/proyectos': { label: 'Proyectos', slug: 'proyectos', title: 'Cosas que he construido.' },
    '/experiencia': { label: 'Experiencia', slug: 'experiencia', title: 'Dónde he trabajado.' },
    '/certificados': { label: 'Certificados', slug: 'certificados', title: 'Certificaciones.' },
    '/educacion': { label: 'Educación', slug: 'educación', title: 'Lo que sigo aprendiendo.' },
    '/investigacion': { label: 'Investigación', slug: 'investigación', title: 'Investigación.' },
    '/contacto': { label: 'Contacto', slug: 'contacto', title: '¿Hablamos?' },
  },
};

/** "001", "002"… — the mono index shown next to each section label. */
export function sectionIndex(section: Section): string {
  return String(SECTIONS.indexOf(section) + 1).padStart(3, '0');
}

export function getSection(path: SectionPath): Section {
  const section = SECTIONS.find((s) => s.path === path);
  if (!section) throw new Error(`Unknown section: ${path}`);
  return section;
}
