import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/LangProvider';
import { useReducedMotion } from '../lib/hooks';
import { useMode } from '../components/Mode';
import type { Study } from './runtime';
import './stage.css';

type Status = 'poster' | 'ready' | 'paused' | 'lost';

export function Stage({ name = 'identity' }: { name?: Study }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const professional = useMode().mode === 'professional';
  const es = useI18n().lang === 'es';
  const [form, setForm] = useState(0);
  const [travel, setTravel] = useState(0);
  const [status, setStatus] = useState<Status>('poster');
  const [attempt, retry] = useState(0);
  const [still, setStill] = useState(false);
  const live = !reduced && !still && !professional;
  const labels = es ? ['Grafito', 'Malla', 'Puntos', 'Fragmentos'] : ['Graphite', 'Wire', 'Points', 'Fragments'];
  const caption = name === 'identity'
    ? es ? 'Escultura provisional' : 'Provisional sculpture'
    : name === 'infrastructure' ? 'II / Infrastructure' : 'III / Intelligence';

  useEffect(() => {
    const el = canvas.current;
    setStatus('poster');
    if (!live || !el) return;
    const controller = new AbortController();
    const { signal } = controller;
    const update = (value: Status) => {
      if (signal.aborted) return;
      setStatus(value);
      if (value === 'lost') controller.abort();
    };
    // Returning to a project below the fold should not pay for a WebGL
    // context and three cameras. Start just before the stage is in view.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || signal.aborted) return;
      observer.disconnect();
      void import('./runtime').then(({ start }) => {
        if (!signal.aborted) return start(el, name, signal, update);
      }).catch(() => update('lost'));
    }, { rootMargin: '200px 0px' });
    observer.observe(el);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, [live, name, attempt]);

  const active = status === 'ready' || status === 'paused';
  return (
    <figure className="study" data-scene={name} data-status={status} data-static={!live || status === 'lost' ? '' : undefined}>
      <div className="stage-surface" data-progress={name === 'identity' ? undefined : travel}>
        <img src={`/studies/${name}.jpg`} alt="" fetchPriority="high" />
        {live && <canvas key={attempt} ref={canvas} data-form={form} aria-hidden="true" />}
      </div>
      <figcaption>
        <span>{caption}</span>
        {name !== 'identity' && active && (
          <label className="travel">
            {es ? 'Cámara' : 'Camera'}
            <input type="range" min="0" max="1" step=".01" value={travel}
              onChange={event => setTravel(event.currentTarget.valueAsNumber)} />
          </label>
        )}
        {name === 'identity' && active && (
          <span className="forms" role="group" aria-label={es ? 'Vista de la escultura' : 'Sculpture view'}>
            {labels.map((label, i) => (
              <button key={i} type="button" onClick={() => setForm(i)} aria-pressed={i === form}>{label}</button>
            ))}
          </span>
        )}
        {!professional && !reduced && (status === 'lost'
          ? <button onClick={() => retry(n => n + 1)}>{es ? 'Reintentar 3D' : 'Retry 3D'}</button>
          : <button onClick={() => setStill(!still)}>{still ? (es ? 'Activar 3D' : 'Enable 3D') : (es ? 'Imagen fija' : 'Still image')}</button>)}
      </figcaption>
    </figure>
  );
}

export function localStudy() {
  if (!['localhost','127.0.0.1','[::1]'].includes(location.hostname)) return;
  const study = new URLSearchParams(location.search).get('study');
  if (study === 'infrastructure' || study === 'intelligence') return study;
}

export function Screening({ name }: { name: 'infrastructure' | 'intelligence' }) {
  const es = useI18n().lang === 'es';
  return (
    <section className="screening container">
      <h1>{name === 'infrastructure' ? 'Infrastructure' : 'Intelligence'}</h1>
      <Stage key={name} name={name}/>
      <nav aria-label={es ? 'Estudios 3D' : '3D studies'}>
        <a href="/">Identity</a>
        <a href="?study=infrastructure">Infrastructure</a>
        <a href="?study=intelligence">Intelligence</a>
      </nav>
      <p>{name === 'intelligence' ? 'LexCo — Python — SpecForge — LLM — LexAI' :
        es ? 'Estudio de luz lateral y profundidad' : 'Study of side light and depth'}</p>
    </section>
  );
}
