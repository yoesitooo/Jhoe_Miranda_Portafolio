import { Link } from 'react-router-dom';
import { useMode } from '../components/Mode';
import { TagCarousel } from '../components/TagCarousel';
import { useI18n } from '../i18n/LangProvider';
import { SECTIONS } from '../lib/sections';
import { jobDate } from './jobDate';
import { useMotion } from '../motion/useMotion';
import './home.css';
import './journey.css';
import { Stage, Screening, localStudy } from '../experience/Stage';

function Study() {
  return (
    <svg aria-hidden="true" viewBox="0 0 480 580" preserveAspectRatio="xMidYMid slice">
      <rect width="480" height="580" fill="var(--sage)" />
      {Array.from({ length: 15 }, (_, i) => (
        <g key={i} transform={`translate(${435 - i * 37} ${60 + i * 14})`}>
          <path d="M0 0l130 96v520H0Z" fill="#272825" />
          <path d="M0 0l12 -5 130 96 -12 5Z" fill="var(--paper)" />
          <path d="M130 96l12 -5v520h-12Z" fill="#111210" />
        </g>
      ))}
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
            aria-label={t('viewSummary', { title: project.title })} aria-describedby={`summary-${project.id}`} aria-haspopup="dialog">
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
            <p id={`summary-${project.id}`}>{project.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Home() {
  const study = localStudy();
  return study ? <Screening name={study} /> : <PortfolioHome />;
}

function PortfolioHome() {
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
      <div className={light ? undefined : 'journey'}>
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
        {light ? <figure aria-hidden="true">
          <div><Study /></div>
          <figcaption className="folio-meta">
            <span>Fig. 01　{es ? 'Pórticos' : 'Portals'}</span>
            <span>@{author.username}</span>
          </figcaption>
        </figure> : <Stage />}
        <nav aria-label={t('exploreTitle')}>
          {SECTIONS.map((s, i) => (
            <Link key={s.path} to={s.path}>
              <span className="folio-meta">0{i + 1}</span>{section(s).label}
              {light && <span aria-hidden="true">→</span>}
            </Link>
          ))}
        </nav>
        {!light && <>
          <div className="chapter chapter-arch">
            <span className="folio-meta">02 / 06　{es ? 'Infraestructura' : 'Infrastructure'}</span>
            <h2>{es ? 'Estructura' : 'Structure'}</h2>
            <p>{es ? 'Relevo usa PostgreSQL como cola para entregar webhooks y reintentar los envíos fallidos.' : 'Relevo uses PostgreSQL as a queue to deliver webhooks and retry failed deliveries.'}</p>
          </div>
          <div className="chapter chapter-intel">
            <span className="folio-meta">03 / 06　{es ? 'Inteligencia' : 'Intelligence'}</span>
            <h2>{es ? 'Inferencia' : 'Inference'}</h2>
            <p>{es ? 'En SpecForge, varios agentes convierten una especificación en código y usan pruebas para corregirlo.' : 'In SpecForge, agents turn a specification into code and use tests to repair it.'}</p>
          </div>
        </>}
      </section>
      </div>

      <section className="folio-note">
        <h2>{t('aboutTitleA')}<em>{t('aboutTitleB')}</em></h2>
        <p>{author.description}</p>
      </section>
      <SelectedWork />
      <section className="folio-stack">
        <h2 className="folio-meta">{t('stackTitle')}</h2>
        <TagCarousel items={stack} />
      </section>
      {!light && <>
        <section className="trajectory">
          <span className="folio-meta">05 / 06</span>
          <h2>{es ? 'Trayectoria' : 'Trajectory'}</h2>
          {content.experience.map((job, i) => (
            <Link key={job.role} to={`/experiencia#role-${i + 1}`}>
              <time dateTime={job.start}>{jobDate(job.start, lang)}</time>
              <span>{job.role}{job.company && <em>{job.company}</em>}</span>
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
          <nav aria-label={es ? 'Trayectoria' : 'Trajectory'}>{SECTIONS.slice(2,5).map(s => <Link key={s.path} to={s.path}>{section(s).label} <span aria-hidden="true">↗</span></Link>)}</nav>
        </section>
        <section className="connection">
          <span className="folio-meta">06 / 06　{es ? 'Contacto' : 'Connection'}</span>
          <h2><Link to="/contacto">{section(SECTIONS[5]).title} <span aria-hidden="true">↗</span></Link></h2>
          <div className="folio-links">
            {author.socials.filter(s => s.type === 'mail' || s.type === 'linkedin').map(s => (
              <a key={s.type} href={s.url} target={s.type === 'mail' ? undefined : '_blank'} rel="noopener noreferrer">
                {s.type === 'mail' ? s.label : 'LinkedIn'} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </section>
      </>}
    </div>
  );
}
