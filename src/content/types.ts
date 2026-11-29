/** Any entry can carry an `es` block that overrides its fields in Spanish. */
export type Localized<T> = T & { es?: Partial<T> };

export type SocialType = 'github' | 'twitter' | 'linkedin' | 'instagram' | 'facebook' | 'mail' | 'web';

export interface Social {
  type: SocialType;
  url: string;
  label: string;
}

export interface Author {
  id: string;
  username: string;
  name: string;
  github_url: string;
  avatar: string;
  bio: string;
  /** Hex color (#rrggbb) used by the animated edge glow. Horum brand color of the author. */
  author_theme: string;
  description: string;
  /** Optional link to a PDF résumé. When set, a "CV" button appears in the hero. */
  cv_url?: string;
  contact?: { title: string; text: string };
  socials: Social[];
}

export interface StackItem {
  name: string;
  kind: string;
}

/** Buckets used by the filter chips on the projects page. A project can be in several. */
export type ProjectArea = 'fullstack' | 'ai' | 'backend' | 'web';

export interface Project {
  /** Also the URL slug: /proyectos/<id> opens this project directly. */
  id: string;
  title: string;
  category: string;
  areas: ProjectArea[];
  type?: 'project' | 'repo';
  image?: string;
  live_url?: string;
  repo_url?: string;
  /** One line: shown in link previews and search results. */
  description: string;
  /** Long text for the project dialog. Blank lines separate paragraphs. */
  summary?: string;
  /** What I did and with whom. */
  role?: string;
  year?: string;
  /** Key numbers or outcomes, shown in the dialog. */
  highlights?: string[];
  tags: string[];
}

export interface Credential {
  title: string;
  institution: string;
  date?: string;
  hours?: string;
  credential_id?: string;
  credential_url?: string;
  image?: string;
  /** Extra details, shown only in the dialog. */
  description?: string;
}

export interface Job {
  role: string;
  company?: string;
  company_url?: string;
  location?: string;
  start?: string;
  end?: string;
  content?: string[];
  highlights?: string[];
  tags?: string[];
}

export type ResearchProfileType = 'scholar' | 'orcid' | 'cvlac';

export interface ResearchProfile {
  type: ResearchProfileType;
  url: string;
  label: string;
}

export type ResearchType = 'ponencia' | 'articulo';

export interface ResearchItem {
  id: string;
  type: ResearchType;
  title: string;
  venue?: string;
  location?: string;
  date?: string;
  authors?: string[];
  description?: string;
  tags?: string[];
  document_url?: string;
  certificate_url?: string;
  url?: string;
  doi?: string;
}
