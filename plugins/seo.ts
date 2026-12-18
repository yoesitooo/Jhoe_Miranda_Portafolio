/**
 * Build-time SEO for a client-rendered SPA.
 *
 * Link previews (LinkedIn, WhatsApp, Slack…) and most crawlers don't run JS, so
 * after the build this writes one small HTML file per route (dist/<route>/index.html)
 * that is the normal app shell with that route's <title>, description and Open Graph
 * tags. The app boots the same way on every one of them.
 *
 * Also emits sitemap.xml and robots.txt, and injects JSON-LD (schema.org Person).
 *
 * Absolute URLs come from SITE_URL, or from Vercel's VERCEL_PROJECT_PRODUCTION_URL
 * at build time. Without either (local builds) the tags use relative URLs.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';
import { author, experience, projects } from '../src/content/data.ts';

const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
).replace(/\/$/, '');

const abs = (path: string) => `${SITE_URL}${path}`;

interface PageMeta {
  path: string;
  title: string;
  description: string;
  image: string;
}

const SECTION_META: Omit<PageMeta, 'image'>[] = [
  { path: '/proyectos', title: 'Projects', description: `Things ${author.name} has built: SaaS, AI agents, backend services and websites.` },
  { path: '/experiencia', title: 'Experience', description: `Where ${author.name} has worked: Horum Labs and freelance web development.` },
  { path: '/certificados', title: 'Certificates', description: `Certifications of ${author.name}.` },
  { path: '/educacion', title: 'Education', description: `${author.name}: Systems Engineering at Universidad Distrital, hackathons and courses.` },
  { path: '/investigacion', title: 'Research', description: `Research by ${author.name}.` },
  { path: '/contacto', title: 'Contact', description: `Get in touch with ${author.name}: email, LinkedIn, GitHub and CV.` },
];

function pages(): PageMeta[] {
  const home: PageMeta = {
    path: '/',
    title: `${author.name} — ${author.bio}`,
    description: author.description,
    image: '/og.png',
  };
  const sections = SECTION_META.map((s) => ({ ...s, title: `${s.title} — ${author.name}`, image: '/og.png' }));
  const projectPages = projects.map((p) => ({
    path: `/proyectos/${p.id}`,
    title: `${p.title} — ${author.name}`,
    description: p.description,
    image: p.image ? `/og/${p.id}.jpg` : '/og.png',
  }));
  return [home, ...sections, ...projectPages];
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const clip = (s: string, max = 200) => (s.length <= max ? s : `${s.slice(0, s.lastIndexOf(' ', max - 1))}…`);

function headTags(page: PageMeta): string {
  const url = abs(page.path);
  const description = esc(clip(page.description));
  const title = esc(page.title);
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    SITE_URL && `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${page.path === '/' ? 'profile' : 'website'}" />`,
    `<meta property="og:site_name" content="${esc(author.name)}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    SITE_URL && `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${abs(page.image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${abs(page.image)}" />`,
  ]
    .filter(Boolean)
    .map((tag) => `    ${tag}`)
    .join('\n');
}

function jsonLd(): string {
  const current = experience.find((j) => j.company && !j.end);
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: author.name,
    alternateName: author.username,
    jobTitle: author.bio,
    description: author.description,
    image: author.avatar,
    ...(SITE_URL && { url: SITE_URL }),
    sameAs: author.socials.filter((s) => s.type !== 'mail' && s.type !== 'web').map((s) => s.url),
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universidad Distrital Francisco José de Caldas' },
    ...(current && { worksFor: { '@type': 'Organization', name: current.company, url: current.company_url } }),
    address: { '@type': 'PostalAddress', addressLocality: 'Bogotá', addressCountry: 'CO' },
  };
  return `    <script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`;
}

const SEO_BLOCK = /<!--seo-->[\s\S]*?<!--\/seo-->/;
const block = (page: PageMeta) => `<!--seo-->\n${headTags(page)}\n${jsonLd()}\n    <!--/seo-->`;

export function seo(): Plugin {
  let outDir = 'dist';
  return {
    name: 'portfolio-seo',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    transformIndexHtml(html) {
      return html.replace(SEO_BLOCK, block(pages()[0]));
    },
    closeBundle() {
      const shell = readFileSync(join(outDir, 'index.html'), 'utf8');
      for (const page of pages().slice(1)) {
        const file = join(outDir, page.path, 'index.html');
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, shell.replace(SEO_BLOCK, block(page)));
      }

      writeFileSync(
        join(outDir, 'robots.txt'),
        `User-agent: *\nAllow: /\n${SITE_URL ? `\nSitemap: ${abs('/sitemap.xml')}\n` : ''}`,
      );
      if (SITE_URL) {
        const urls = pages()
          .map((p) => `  <url><loc>${abs(p.path)}</loc></url>`)
          .join('\n');
        writeFileSync(
          join(outDir, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        );
      }
    },
  };
}
