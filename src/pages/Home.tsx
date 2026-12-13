import { Link } from 'react-router-dom';
import { useMode } from '../components/Mode';
import { TagCarousel } from '../components/TagCarousel';
import { useI18n } from '../i18n/LangProvider';
import { SECTIONS } from '../lib/sections';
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

export function Home() {
  const { t, content, lang, section } = useI18n();
  const { mode } = useMode();
  const light = mode === 'professional';
  const es = lang === 'es';
  const { author, stack } = content;
  const [role, focus] = author.bio.split(' · ');

  return (
    <div className="container">
      <title>{`${author.name} — ${author.bio}`}</title>
      <section className={`folio folio--${mode}`}>
        <p className="folio-kicker">{es ? '01 / 06   Identidad' : '01 / 06   Identity'}</p>
        <h1>{author.name}</h1>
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
      <section className="folio-stack">
        <h2 className="folio-meta">{t('stackTitle')}</h2>
        <TagCarousel items={stack} />
      </section>
    </div>
  );
}
