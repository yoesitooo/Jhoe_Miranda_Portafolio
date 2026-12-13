import { Link } from 'react-router-dom';
import { useMode } from '../components/Mode';
import { TagCarousel } from '../components/TagCarousel';
import { useI18n } from '../i18n/LangProvider';
import { SECTIONS } from '../lib/sections';
import { useMotion } from '../motion/useMotion';
import './home.css';

// One blade per angular sample. Modulate the aperture independently of the rim.
const blades = Array.from({ length: 104 }, (_, i) => {
  const a = i * Math.PI / 52;
  const point = (radius: number, angle: number) =>
    [radius * Math.cos(angle), radius * Math.sin(angle)].map(Math.round).join(',');
  const rim = 293 + 27 * Math.sin(3 * a);
  const hole = 141 + 30 * Math.cos(2 * a - 0.8);
  const tip = point(hole, a + 0.69);
  const edge = point(rim, a);
  const back = point(rim - 6, a + 0.049);
  return <path key={i} d={`M${tip} L${edge} ${back} Z`} opacity={0.67 + 0.33 * Math.sin(2 * a + 1)} />;
});

function Study({ light }: { light: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 480 580" preserveAspectRatio="xMidYMid slice">
      {light ? (
        <>
          <rect width="480" height="580" fill="var(--sage)" />
          {Array.from({ length: 15 }, (_, i) => (
            <g key={i} transform={`translate(${435 - i * 37} ${60 + i * 14})`}>
              <path d="M0 0l130 96v520H0Z" fill="#272825" />
              <path d="M0 0l12 -5 130 96 -12 5Z" fill="var(--paper)" />
              <path d="M130 96l12 -5v520h-12Z" fill="#111210" />
            </g>
          ))}
        </>
      ) : (
        <>
          <rect width="480" height="580" fill="#242522" />
          <path d="M0 193H480M0 387H480M160 0V580M320 0V580" stroke="#41423d" />
          <defs>
            <linearGradient id="blade" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="var(--paper)" />
              <stop offset="1" stopColor="var(--sage)" />
            </linearGradient>
          </defs>
          <g transform="translate(240 290) rotate(23) scale(.94 1.27)" fill="url(#blade)">
            {blades}
          </g>
          <path d="M230 290h20M240 280v20" stroke="var(--paper)" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}

function SelectedWork() {
  const { content: { projects }, lang, t } = useI18n();
  const selected = projects.filter(p => ['lexai', 'specforge', 'relevo'].includes(p.id));
  return (
    <section className="folio-work" aria-labelledby="work-heading">
      <header>
        <span className="folio-meta" aria-hidden="true">04 / 06</span>
        <h2 id="work-heading">{lang === 'es' ? 'Proyectos seleccionados' : 'Selected work'}</h2>
        <Link to="/proyectos">{t('viewProjects')} <span aria-hidden="true">⟶</span></Link>
      </header>
      <div className="folio-spread">
        {selected.map((project, index) => (
          <Link className="folio-case" key={project.id} to={`/proyectos/${project.id}`} state={{ fromSelection: true }}
            aria-label={t('viewSummary', { title: project.title })} aria-haspopup="dialog">
            {project.image && (
              <span className="folio-cover">
                <img src={project.image} alt="" width="1280" height="720" loading="lazy" decoding="async"
                  srcSet={`${project.image.replace('.webp', '-640.webp')} 640w, ${project.image} 1280w`}
                  sizes={`(max-width: 720px) 90vw, ${index === 0 ? '55vw' : '30vw'}`} />
              </span>
            )}
            <h3>
              <span className="folio-meta">{String(projects.indexOf(project) + 1).padStart(2, '0')}</span>
              {project.title}
              <span aria-hidden="true">↗</span>
            </h3>
            {index === 0 && <p>{project.description}</p>}
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Home() {
  const root = useMotion('identity');
  const { t, content, lang, section } = useI18n();
  const { mode } = useMode();
  const light = mode === 'professional';
  const es = lang === 'es';
  const { author, stack } = content;
  const [role, focus] = author.bio.split(' · ');

  return (
    <div ref={root} className="container">
      <title>{`${author.name} — ${author.bio}`}</title>
      <section className={`folio folio--${mode}`}>
        {!light && (
          <div className="folio-grid" aria-hidden="true">
            {Array.from({ length: 11 }, (_, i) => <i key={i} style={{ left: `${(i + 1) / 12 * 100}%` }} />)}
            {Array.from({ length: 5 }, (_, i) => <b key={i} style={{ top: `${(i + 1) / 6 * 100}%` }} />)}
          </div>
        )}
        <p className="folio-kicker">
          {es ? '01 / 06   Identidad' : '01 / 06   Identity'}
          {!light && <span className="folio-init" aria-hidden="true">{es ? 'Inicializando' : 'Initializing'}</span>}
        </p>
        <h1>
          {author.name}
          {!light && <span aria-hidden="true" className="folio-mask">{author.name}</span>}
        </h1>
        <div className="folio-profile">
          <p className="folio-meta">{t('eyebrow')}</p>
          <p className="folio-role">{role}</p>
          <p className="folio-focus">{focus}</p>
          <div className="folio-links">
            <Link to="/proyectos">{t('viewProjects')} <span aria-hidden="true">⟶</span></Link>
            {author.cv_url && <a href={author.cv_url} download>{t('downloadCv')} <span aria-hidden="true">↓</span></a>}
          </div>
          {light && (
            <div className="folio-links folio-social">
              {author.socials.filter(s => s.type === 'github' || s.type === 'linkedin').map(s => (
                <a href={s.url} key={s.type} target="_blank" rel="noopener noreferrer">
                  {s.type === 'github' ? 'GitHub' : 'LinkedIn'} <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          )}
        </div>
        <figure aria-hidden="true">
          <div><Study light={light} /></div>
          <figcaption className="folio-meta">
            <span>Fig. 01　{es ? 'Estudio de retrato' : 'Portrait study'}</span>
            <span>@{author.username}</span>
          </figcaption>
        </figure>
        <nav aria-label={t('exploreTitle')}>
          {SECTIONS.map((s, i) => (
            <Link key={s.path} to={s.path}>
              <span className="folio-meta">0{i + 1}</span>{section(s).label}
              {light && <span aria-hidden="true">→</span>}
            </Link>
          ))}
        </nav>
      </section>

      <section className="folio-note">
        <h2>{t('aboutTitleA')}<em>{t('aboutTitleB')}</em></h2>
        <p>{author.description}</p>
      </section>
      <SelectedWork />
      <section className="folio-stack">
        <h2 className="folio-meta">{t('stackTitle')}</h2>
        <TagCarousel items={stack} />
      </section>
    </div>
  );
}
