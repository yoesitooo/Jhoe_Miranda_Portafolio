import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as data from '../content/data';
import { socialDestination, visibleRepository } from '../lib/availability';
import type { Localized } from '../content/types';
import { SECTION_COPY, type Section, type SectionCopy } from '../lib/sections';
import { kindLabelsEs, strings, type Lang, type StringKey } from './strings';

const STORAGE_KEY = 'lang';

/** Merges the `es` overrides of an entry when the language is Spanish. */
export function localize<T extends object>(entry: Localized<T>, lang: Lang): T {
  const { es, ...base } = entry;
  return (lang === 'es' && es ? { ...base, ...es } : base) as T;
}

function buildContent(lang: Lang) {
  const author = localize(data.author, lang);
  return {
    author: { ...author, socials: author.socials.map(s => ({ ...s, url: socialDestination(s.url) })) },
    stack: data.stack,
    projects: data.projects.map((p) => {
      const project = localize(p, lang);
      return { ...project, repo_url: visibleRepository(project.repo_url), type: project.type ?? 'project', tags: project.tags ?? [] };
    }),
    certificates: data.certificates.map((c) => localize(c, lang)),
    education: data.education.map((c) => localize(c, lang)),
    experience: data.experience.map((j) => localize(j, lang)),
    researchProfiles: data.researchProfiles.map((p) => localize(p, lang)),
    research: data.research.map((r) => localize(r, lang)),
  };
}

export type Content = ReturnType<typeof buildContent>;

interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: StringKey, vars?: Record<string, string | number>) => string;
  section: (section: Section) => SectionCopy;
  kind: (kind: string) => string;
  content: Content;
}

const I18nContext = createContext<I18n | null>(null);

const isLang = (value: string | null): value is Lang => value === 'en' || value === 'es';

/**
 * Initial language, in order of priority:
 *  1. `?lang=es|en` in the URL — so a link can be sent in the recruiter's language (it is then remembered);
 *  2. the language chosen on a previous visit;
 *  3. the browser language (Spanish → es, anything else → en).
 */
function initialLang(): Lang {
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (isLang(fromUrl)) {
    try {
      localStorage.setItem(STORAGE_KEY, fromUrl);
    } catch {
      /* storage unavailable */
    }
    return fromUrl;
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isLang(stored)) return stored;
  } catch {
    /* storage unavailable */
  }
  return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en';
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable — language just won't persist */
    }
  }, []);

  const value = useMemo<I18n>(
    () => ({
      lang,
      setLang,
      t: (key, vars) =>
        Object.entries(vars ?? {}).reduce<string>(
          (text, [name, v]) => text.replace(`{${name}}`, String(v)),
          strings[lang][key],
        ),
      section: (section) => SECTION_COPY[lang][section.path],
      kind: (kind) => (lang === 'es' ? (kindLabelsEs[kind] ?? kind) : kind),
      content: buildContent(lang),
    }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <LangProvider>');
  return ctx;
}
