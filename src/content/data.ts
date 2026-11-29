/**
 * All the page content lives here. Write in English and add an `es` block
 * with only the fields that change in Spanish.
 *
 * Images go in /public/uploads and are referenced as `/uploads/<file>`.
 * CV PDFs live in /public/cv.
 */
import type {
  Author,
  Credential,
  Job,
  Localized,
  Project,
  ResearchItem,
  ResearchProfile,
  StackItem,
} from './types';

export const author: Localized<Author> = {
  id: 'Jhoe',
  username: 'yoesitooo',
  name: 'Jhoe Miranda',
  github_url: 'https://github.com/yoesitooo',
  avatar: 'https://avatars.githubusercontent.com/u/217490286?v=4',
  bio: 'Junior Software Developer · Backend & Full-Stack (TypeScript, Python)',
  author_theme: '#6306F8',
  description:
    'Systems Engineering student (entering 7th semester in Jan 2027, Universidad Distrital) who builds and tests complete products. My main project, LexAI, is a legal-tech SaaS with a background worker, LLM integration and 846 automated tests running in CI. I work mostly in TypeScript/Next.js and Python/FastAPI. Co-founder of Horum Labs, based in Bogotá and open to remote work.',
  cv_url: '/cv/jhoe-miranda-cv-en.pdf',
  contact: {
    title: "Let's talk?",
    text: 'If you have a project, an idea or an opportunity, reach out through any of these channels.',
  },
  socials: [
    { type: 'github', url: 'https://github.com/yoesitooo', label: 'yoesitooo' },
    { type: 'linkedin', url: 'https://www.linkedin.com/in/jhoe-miranda', label: 'Jhoe Miranda' },
    { type: 'twitter', url: 'https://x.com/Jhoe_M_A_01', label: '@Jhoe_M_A_01' },
    { type: 'web', url: 'https://horumlabs.com/autor/Jhoe', label: 'Horum Labs' },
    { type: 'mail', url: 'mailto:jhoeluisjeanpaul@gmail.com', label: 'jhoeluisjeanpaul@gmail.com' },
  ],
  es: {
    bio: 'Desarrollador de Software Junior · Backend y Full-Stack (TypeScript, Python)',
    description:
      'Estudiante de Ingeniería de Sistemas (pasando a 7.º semestre en 2027-1, Universidad Distrital) que construye y prueba productos completos. Mi proyecto principal, LexAI, es un SaaS LegalTech con un worker en segundo plano, integración con LLMs y 846 pruebas automatizadas en integración continua. Trabajo con TypeScript/Next.js y Python/FastAPI. Cofundador de Horum Labs, en Bogotá y disponible para trabajo remoto.',
    cv_url: '/cv/jhoe-miranda-cv-es.pdf',
    contact: {
      title: '¿Hablamos?',
      text: 'Si tienes un proyecto, una idea o una oportunidad, escríbeme por cualquiera de estos canales.',
    },
  },
};

export const stack: StackItem[] = [
  { name: 'TypeScript', kind: 'language' },
  { name: 'JavaScript', kind: 'language' },
  { name: 'Python', kind: 'language' },
  { name: 'SQL', kind: 'language' },
  { name: 'Next.js', kind: 'frontend' },
  { name: 'React', kind: 'frontend' },
  { name: 'Tailwind CSS', kind: 'frontend' },
  { name: 'Angular', kind: 'frontend' },
  { name: 'FastAPI', kind: 'backend' },
  { name: 'Node.js', kind: 'backend' },
  { name: 'Fastify', kind: 'backend' },
  { name: 'PostgreSQL', kind: 'database' },
  { name: 'Prisma', kind: 'database' },
  { name: 'Supabase', kind: 'database' },
  { name: 'Firebase', kind: 'database' },
  { name: 'Vitest', kind: 'testing' },
  { name: 'fast-check', kind: 'testing' },
  { name: 'pytest', kind: 'testing' },
  { name: 'Playwright', kind: 'testing' },
  { name: 'Docker', kind: 'devops' },
  { name: 'GitHub Actions', kind: 'devops' },
  { name: 'AWS EC2', kind: 'cloud' },
  { name: 'LLM APIs', kind: 'ai' },
  { name: 'Git', kind: 'tooling' },
];

export const projects: Localized<Project>[] = [
  {
    id: 'lexai',
    title: 'LexAI',
    category: 'saas',
    areas: ['fullstack', 'ai'],
    role: 'Co-developer with Alexander Morales: deadline engine, notifications, LLM layer, test suite and Docker deployment.',
    year: '2026',
    highlights: [
      '846 automated tests in 76 files, on every push',
      'Deadlines in Colombian business days, holidays included',
      'Test deployment on AWS EC2 with Docker Compose + Caddy',
    ],
    type: 'project',
    image: '/uploads/lexai.webp',
    live_url: 'https://lexai-horumlabs.vercel.app',
    repo_url: 'https://github.com/yoesitooo/LexAI-AWS',
    description: 'Legal-tech SaaS that monitors court cases for lawyers in Colombia and computes legal deadlines.',
    summary:
      'Legal-tech SaaS for independent lawyers in Colombia. Started at a hackathon and built with a teammate: a Next.js web app plus an independent node-cron worker that checks the national court system (CPNU) every business day, detects new court actions and analyses them with an LLM.\n\nLegal deadlines are computed in Colombian business days (holidays included), with email and in-app notifications before they expire, behind a provider-agnostic LLM layer (OpenAI, Anthropic, Gemini).\n\n846 automated tests in 76 files (unit, integration, accessibility and property-based with fast-check) run on every push with GitHub Actions. Packaged with Docker Compose (web, worker, PostgreSQL, Caddy with automatic HTTPS) in a multi-stage, non-root image and test-deployed on AWS EC2. The public demo on Vercel + Supabase gives each visitor an isolated sandbox account that expires after 24 h.',
    tags: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL', 'Docker', 'Vitest', 'LLM'],
    es: {
      role: 'Codesarrollador con Alexander Morales: motor de plazos, notificaciones, capa LLM, suite de pruebas y despliegue con Docker.',
      highlights: [
        '846 pruebas automatizadas en 76 archivos, en cada push',
        'Plazos en días hábiles colombianos, con festivos',
        'Despliegue de prueba en AWS EC2 con Docker Compose + Caddy',
      ],
      description: 'SaaS LegalTech que vigila procesos judiciales para abogados en Colombia y calcula plazos legales.',
      summary:
        'SaaS LegalTech para abogados independientes en Colombia. Nació en una hackatón y lo construí con un compañero: una app web en Next.js y un worker independiente con node-cron que consulta cada día hábil la CPNU de la Rama Judicial, detecta actuaciones nuevas y las analiza con un LLM.\n\nLos plazos legales se calculan en días hábiles colombianos (con festivos), con notificaciones por email e in-app antes de que venzan, sobre una capa LLM independiente del proveedor (OpenAI, Anthropic, Gemini).\n\n846 pruebas automatizadas en 76 archivos (unitarias, integración, accesibilidad y basadas en propiedades con fast-check) corren en cada push con GitHub Actions. Empaquetado con Docker Compose (web, worker, PostgreSQL, Caddy con HTTPS automático) en una imagen multi-stage sin root y con despliegue de prueba en AWS EC2. El demo público en Vercel + Supabase le da a cada visitante una cuenta aislada que se borra a las 24 h.',
    },
  },
  {
    id: 'specforge',
    title: 'SpecForge',
    category: 'ai agents',
    areas: ['ai'],
    role: 'Solo project.',
    year: '2026',
    highlights: [
      '102 pytest tests in CI',
      'Automatic fallback across 6 free LLM tiers and subscription CLIs',
      'Repairs run on their own git branch, with rollback',
    ],
    type: 'project',
    image: '/uploads/specforge.webp',
    live_url: '',
    repo_url: 'https://github.com/yoesitooo/SpecForge',
    description: 'Multi-agent tool: spec-driven project generation and test-validated repair.',
    summary:
      'Python multi-agent tool with two modes.\n\nGenerate: an idea becomes user stories with EARS acceptance criteria and use cases → design contracts → a task plan with one owner per file, implemented by parallel agents in dependency waves, each with only the context its task needs. Every stage artifact is validated on arrival (unique IDs, no dependency cycles, criteria coverage).\n\nRepair: reproduce the failing tests → localize → minimal SEARCH/REPLACE patch → re-run, on its own git branch with rollback. Past fixes are remembered in SQLite FTS5. An LLM router falls back automatically across free tiers (Gemini, Groq, Cerebras, OpenRouter…) and subscription CLIs. 102 pytest tests in CI.',
    tags: ['Python', 'asyncio', 'httpx', 'SQLite FTS5', 'pytest', 'LLM'],
    es: {
      role: 'Proyecto individual.',
      highlights: [
        '102 pruebas con pytest en CI',
        'Respaldo automático entre 6 planes gratis de LLM y CLIs de suscripción',
        'Las reparaciones corren en su propia rama git, con reversión',
      ],
      category: 'agentes ia',
      description: 'Herramienta multi-agente: generación guiada por especificaciones y reparación validada con pruebas.',
      summary:
        'Herramienta multi-agente en Python con dos modos.\n\nGenerar: una idea se convierte en historias de usuario con criterios EARS y casos de uso → contratos de diseño → un plan de tareas con un dueño por archivo, implementado por agentes en paralelo por olas, cada uno con solo el contexto que necesita. Cada artefacto se valida al llegar (IDs únicos, dependencias sin ciclos, cobertura de criterios).\n\nReparar: reproduce las pruebas que fallan → localiza → parche mínimo SEARCH/REPLACE → vuelve a correr, en su propia rama git con reversión. Los arreglos pasados se recuerdan en SQLite FTS5. Un router de LLMs cambia solo entre planes gratis (Gemini, Groq, Cerebras, OpenRouter…) y CLIs de suscripción. 102 pruebas con pytest en CI.',
    },
  },
  {
    id: 'relevo',
    title: 'Relevo',
    category: 'backend',
    areas: ['backend'],
    role: 'Solo project.',
    year: '2026',
    highlights: [
      '38 tests on real PostgreSQL',
      '4 concurrent workers, 0 duplicate deliveries',
      'Playwright e2e and Postman (Newman) in CI',
    ],
    type: 'project',
    image: '/uploads/relevo.webp',
    live_url: '',
    repo_url: 'https://github.com/yoesitooo/Relevo',
    description: 'Webhook relay with verified signatures, deduplication and retries, using PostgreSQL as the queue.',
    summary:
      'Webhook relay: providers post to it, Relevo verifies the signature over the raw body (Standard Webhooks and GitHub, constant-time compare, 5-minute replay window), stores each event once and answers 202 immediately. A worker then delivers it to every destination with exponential backoff and jitter, re-signing each request with the destination’s own secret.\n\nPostgreSQL is the queue (FOR UPDATE SKIP LOCKED + a lease): a test with 4 concurrent workers over 40 events proves zero duplicate deliveries. Secrets are encrypted at rest (AES-256-GCM). An Angular 22 panel lists events and their delivery timeline and lets you redeliver.\n\n38 tests on real PostgreSQL, Playwright e2e, a Postman collection run with Newman in CI, and Docker Compose. Specs (EARS criteria, contracts, tasks) were written before the code.',
    tags: ['Node.js', 'TypeScript', 'Fastify', 'PostgreSQL', 'Angular', 'Docker'],
    es: {
      role: 'Proyecto individual.',
      highlights: [
        '38 pruebas con PostgreSQL real',
        '4 trabajadores en paralelo, 0 entregas duplicadas',
        'E2e con Playwright y Postman (Newman) en CI',
      ],
      description: 'Relé de webhooks con firmas verificadas, deduplicación y reintentos, usando PostgreSQL como cola.',
      summary:
        'Relé de webhooks: los proveedores le envían sus webhooks, Relevo verifica la firma sobre el cuerpo crudo (Standard Webhooks y GitHub, comparación en tiempo constante, ventana de 5 minutos contra repeticiones), guarda cada evento una sola vez y responde 202 de inmediato. Un trabajador lo entrega a cada destino con espera exponencial y aleatoriedad, re-firmando cada envío con el secreto propio del destino.\n\nPostgreSQL es la cola (FOR UPDATE SKIP LOCKED + arriendo): una prueba con 4 trabajadores en paralelo sobre 40 eventos demuestra cero entregas duplicadas. Los secretos se guardan cifrados (AES-256-GCM). Un panel en Angular 22 muestra los eventos, la línea de tiempo de intentos y permite reenviar.\n\n38 pruebas con PostgreSQL real, e2e con Playwright, colección de Postman corrida con Newman en CI y Docker Compose. Las especificaciones (criterios EARS, contratos, tareas) se escribieron antes del código.',
    },
  },
  {
    id: 'horum-booking',
    title: 'Horum Booking',
    category: 'saas',
    areas: ['fullstack', 'backend'],
    role: 'Lead developer of this Horum Labs team project.',
    year: '2026',
    highlights: [
      'Tenant isolation with Postgres Row Level Security',
      'Embeddable booking widget: one <script> tag',
      'Slot availability with overlap detection',
    ],
    type: 'project',
    image: '/uploads/horum-booking.webp',
    live_url: 'https://horum-booking.vercel.app',
    repo_url: 'https://github.com/yoesitooo/Saas',
    description: 'Multi-tenant white-label booking SaaS with an embeddable widget.',
    summary:
      'Multi-tenant appointment scheduling platform: each business gets its own branches, staff, services and a public booking page that can be embedded on any website with one <script> tag.\n\nFastAPI REST API with versioned routers, a slot-availability algorithm with overlap detection, JWT auth, Google Calendar sync and email notifications. Next.js App Router frontend with owner dashboard and public booking flow. Supabase Postgres with Row Level Security for tenant isolation. Team project at Horum Labs.',
    tags: ['Next.js', 'FastAPI', 'Supabase', 'PostgreSQL', 'Docker'],
    es: {
      role: 'Desarrollador principal de este proyecto en equipo de Horum Labs.',
      highlights: [
        'Aislamiento por negocio con Row Level Security de Postgres',
        'Widget de reservas embebible: una etiqueta <script>',
        'Disponibilidad de horarios con detección de choques',
      ],
      description: 'SaaS de agendamiento marca blanca multi-negocio con widget embebible.',
      summary:
        'Plataforma de agendamiento de citas multi-negocio: cada negocio tiene sus sedes, personal, servicios y una página pública de reservas que se puede incrustar en cualquier sitio con una etiqueta <script>.\n\nAPI REST en FastAPI con routers versionados, algoritmo de disponibilidad con detección de choques, autenticación JWT, sincronización con Google Calendar y notificaciones por correo. Frontend en Next.js App Router con panel del dueño y flujo público de reserva. Supabase Postgres con Row Level Security para aislar a cada negocio. Proyecto en equipo en Horum Labs.',
    },
  },
  {
    id: 'horumlife',
    title: 'HorumLife',
    category: 'pwa',
    areas: ['fullstack', 'ai'],
    role: 'Lead developer of this Horum Labs team project.',
    year: '2026',
    highlights: ['Deny-by-default Firestore rules, data isolated per user', 'AI mentor with Gemini', 'Currently being rebuilt'],
    type: 'project',
    image: '/uploads/horumlife.webp',
    live_url: 'https://horum-life.vercel.app',
    repo_url: 'https://github.com/yoesitooo/HorumLife',
    description: 'Gamified "life OS" PWA: finances, gym, study and habits with an AI mentor.',
    summary:
      'A gamified "life OS" PWA: track finances (budget rings per category), gym workouts, study sessions and daily habits with streaks in one place. Every module feeds XP and stats like an RPG, with a reward store, and a Gemini-powered AI mentor answers in the context of your progress.\n\nGoogle Sign-In and per-user sync to Firestore, locked down with deny-by-default rules. Views only talk to a service layer, so storage and UI stay decoupled. Team project at Horum Labs, currently being rebuilt.',
    tags: ['React 19', 'TypeScript', 'Vite', 'Firebase', 'Gemini'],
    es: {
      role: 'Desarrollador principal de este proyecto en equipo de Horum Labs.',
      highlights: ['Reglas de Firestore que niegan todo por defecto, datos aislados por usuario', 'Mentor con IA (Gemini)', 'En reconstrucción'],
      description: 'PWA "life OS" gamificada: finanzas, gimnasio, estudio y hábitos con un mentor IA.',
      summary:
        'PWA de gestión personal gamificada: finanzas (anillos de presupuesto por categoría), rutinas de gimnasio, sesiones de estudio y hábitos diarios con rachas en un solo lugar. Cada módulo suma XP y estadísticas tipo RPG, con tienda de recompensas, y un mentor con IA (Gemini) responde según tu progreso.\n\nInicio de sesión con Google y sincronización por usuario en Firestore, protegida con reglas que niegan todo por defecto. Las vistas solo hablan con una capa de servicios, así almacenamiento e interfaz quedan desacoplados. Proyecto en equipo en Horum Labs, actualmente en reconstrucción.',
    },
  },
  {
    id: 'sdd-ecosystem',
    title: 'SDD Ecosystem',
    category: 'ai agents',
    areas: ['ai'],
    role: 'Creator.',
    year: '2026',
    highlights: ['11 specialized agents orchestrated as a DAG', '11 supported project types', 'Voice, terminal and Telegram interfaces'],
    type: 'project',
    image: '/uploads/sdd-ecosystem.webp',
    live_url: '',
    repo_url: 'https://github.com/yoesitooo/SDD-Ecosystem-core',
    description: 'Multi-agent system that turns a natural-language description into a working software project.',
    summary:
      'Multi-agent system with two modes.\n\nJarvis: an AI assistant by voice (wake word, Whisper STT, Edge TTS), terminal or Telegram that searches the web, creates Word/Excel/PowerPoint/PDF documents, controls the PC, looks at the screen and keeps a persistent memory.\n\nDAG orchestrator: 11 specialized agents (discovery → requirements → architecture → UX/UI → user stories → tech spec → frontend, backend and database → QA → code review) turn a description into a project for one of 11 supported types (landing, SaaS, API, bots, CLI, mobile, desktop…), with circuit breaker, autopilot and rollback per phase. LLMs via Groq, NVIDIA NIM and the Claude CLI. The precursor of SpecForge.',
    tags: ['Python', 'FastAPI', 'WebSockets', 'Groq', 'Telegram', 'LLM'],
    es: {
      role: 'Creador.',
      highlights: ['11 agentes especializados orquestados como un DAG', '11 tipos de proyecto soportados', 'Interfaces por voz, terminal y Telegram'],
      category: 'agentes ia',
      description: 'Sistema multi-agente que convierte una descripción en lenguaje natural en un proyecto de software funcional.',
      summary:
        'Sistema multi-agente con dos modos.\n\nJarvis: asistente de IA por voz (palabra de activación, Whisper, Edge TTS), terminal o Telegram que busca en internet, crea documentos Word/Excel/PowerPoint/PDF, controla el PC, mira la pantalla y tiene memoria persistente.\n\nOrquestador DAG: 11 agentes especializados (descubrimiento → requisitos → arquitectura → UX/UI → historias de usuario → especificación técnica → frontend, backend y base de datos → QA → revisión de código) convierten una descripción en un proyecto de uno de 11 tipos soportados (landing, SaaS, API, bots, CLI, móvil, escritorio…), con circuit breaker, piloto automático y retroceso por fase. LLMs vía Groq, NVIDIA NIM y la CLI de Claude. El precursor de SpecForge.',
    },
  },
  {
    id: 'lexco',
    title: 'LexCo',
    category: 'research',
    areas: ['ai'],
    role: 'Developer in the AI and Smart Cities Research Group, Universidad Distrital.',
    year: '2026',
    highlights: [
      'SECOP II 2021–2023, up to 114k contracts per year',
      '24% of later sanctions in the top 10%, vs 9% by supplier size',
      'Work in progress',
    ],
    type: 'project',
    image: '/uploads/lexco.webp',
    live_url: '',
    repo_url: 'https://github.com/yoesitooo/LexCO',
    description: 'Machine-learning risk prioritization for Colombian public procurement (SECOP II).',
    summary:
      'Research project with the AI and Smart Cities Research Group at Universidad Distrital: an adaptation to Colombia of Medina-Hernández, Kertész and Fazekas (2026, Scientific Reports) that ranks public contracts by review priority, combining procurement red flags, entity–supplier network metrics and Positive-Unlabeled learning with supplier sanctions as positives.\n\nEnd-to-end prototype on SECOP II 2021–2023 (up to 114k contracts per year). Trained on 2021–2022 and ranking 2023, it catches 24% of later sanctions in the top 10% of the ranking, versus 9% when ordering by supplier size. Includes a Streamlit dashboard, SHAP interpretation and a 28-slide presentation. The output is a priority for human review, not an accusation.',
    tags: ['Python', 'ML', 'Streamlit', 'SHAP', 'PU learning'],
    es: {
      role: 'Desarrollador en el Grupo de Investigación en IA y Ciudades Inteligentes, Universidad Distrital.',
      highlights: [
        'SECOP II 2021–2023, hasta 114 mil contratos por año',
        '24% de las sanciones posteriores en el 10% superior, frente a 9% por tamaño',
        'Trabajo en curso',
      ],
      category: 'investigación',
      description: 'Priorización de riesgo con machine learning en la contratación pública colombiana (SECOP II).',
      summary:
        'Proyecto del Grupo de Investigación en IA y Ciudades Inteligentes de la Universidad Distrital: adaptación a Colombia del método de Medina-Hernández, Kertész y Fazekas (2026, Scientific Reports) que ordena contratos públicos por prioridad de revisión, combinando banderas rojas de contratación, métricas de red entidad–proveedor y aprendizaje Positivo–No Etiquetado con las sanciones a proveedores como positivos.\n\nPrototipo de punta a punta con SECOP II 2021–2023 (hasta 114 mil contratos por año). Entrenado con 2021–2022 y priorizando 2023, encuentra el 24% de las sanciones posteriores en el 10% superior del ranking, frente al 9% ordenando por tamaño del proveedor. Incluye tablero en Streamlit, interpretación con SHAP y una presentación de 28 diapositivas. El resultado es una prioridad para revisión humana, no una acusación.',
      tags: ['Python', 'ML', 'Streamlit', 'SHAP', 'Aprendizaje PU'],
    },
  },
  {
    id: 'colombia-burn-calendar',
    title: 'Colombia Burn Calendar',
    category: 'hackathon',
    areas: ['web'],
    role: 'Team of 3 with Alexander Morales and Tomas Gutierrez.',
    year: '2026',
    highlights: ['Fire activity since 2003 for any municipality or drawn area', 'Harmonized MODIS + VIIRS hot spots'],
    type: 'project',
    image: '/uploads/burn-calendar.webp',
    live_url: 'https://nasa-space-apps-2026-burn-calendar.vercel.app',
    repo_url: 'https://github.com/DrkGodEater9/nasa-space-apps-2026-burn-calendar',
    description: 'Wildfire calendar for Colombia built on NASA MODIS and VIIRS satellite data.',
    summary:
      'NASA Space Apps Challenge 2026 (Ipiales local event). A daily calendar of satellite fire activity since 2003 for any Colombian municipality, department or area you draw on the map, built on harmonized NASA FIRMS hot spots (MODIS + VIIRS). It compares each day with its history to tell an ordinary dry season from an unusual one, and lets you download the data.',
    tags: ['React', 'Python', 'NASA FIRMS'],
    es: {
      role: 'Equipo de 3 con Alexander Morales y Tomas Gutierrez.',
      highlights: ['Actividad de fuego desde 2003 para cualquier municipio o área dibujada', 'Puntos de calor MODIS + VIIRS armonizados'],
      description: 'Calendario de incendios en Colombia con datos satelitales MODIS y VIIRS de la NASA.',
      summary:
        'NASA Space Apps Challenge 2026 (sede Ipiales). Calendario diario de actividad de fuego por satélite desde 2003 para cualquier municipio, departamento o área que dibujes en el mapa en Colombia, sobre los puntos de calor armonizados de NASA FIRMS (MODIS + VIIRS). Compara cada día con su historia para distinguir una temporada seca normal de una inusual, y permite descargar los datos.',
    },
  },
  {
    id: 'vexo-try',
    title: 'VexoTry',
    category: 'landing',
    areas: ['web'],
    role: 'Horum Labs team, client project.',
    year: '2026',
    type: 'project',
    image: '/uploads/vexo-try.webp',
    live_url: 'https://vexo-try.vercel.app',
    repo_url: '',
    description: 'High-impact landing page for AI and automation services, built for conversion.',
    summary:
      'Client landing page built at Horum Labs for Artificial Intelligence and Automation services. Futuristic design with interactive components optimized for conversion, high-fidelity carousels and an immersive experience powered by Framer Motion.',
    tags: ['React', 'Framer Motion', 'Tailwind'],
    es: {
      role: 'Equipo de Horum Labs, proyecto para cliente.',
      description: 'Landing page de alto impacto para servicios de IA y automatización, pensada para convertir.',
      summary:
        'Landing page para un cliente, hecha en Horum Labs, de servicios de Inteligencia Artificial y Automatización. Diseño futurista con componentes interactivos optimizados para conversión, carruseles de alta fidelidad y una experiencia inmersiva impulsada por Framer Motion.',
    },
  },
  {
    id: 'odontologia-yohanna-miranda',
    title: 'Odontología Yohanna Miranda',
    category: 'website',
    areas: ['web'],
    role: 'Freelance, solo.',
    type: 'project',
    image: '/uploads/odontologia-yohanna-miranda.webp',
    live_url: 'https://consultorio-dra-yohanna-miranda.vercel.app',
    repo_url: '',
    description: 'Website for a periodontics and oral medicine specialist in Bogotá, with appointment booking.',
    summary:
      'Freelance project: the digital presentation of Dr. Yohanna Miranda, a periodontics and oral medicine specialist in Bogotá. It showcases dental aesthetics, 3D implants and gum health treatments, her professional background, and lets patients book appointments directly. React and Tailwind on the front, Express backend.',
    tags: ['React', 'Tailwind', 'Express'],
    es: {
      role: 'Freelance, individual.',
      category: 'sitio web',
      description: 'Sitio de una especialista en Periodoncia y Medicina Oral en Bogotá, con agendamiento de citas.',
      summary:
        'Proyecto freelance: la carta de presentación digital de la Dra. Yohanna Miranda, especialista en Periodoncia y Medicina Oral en Bogotá. Destaca tratamientos de estética dental, implantes 3D y salud gingival, su trayectoria profesional, y permite a los pacientes agendar citas directamente. React y Tailwind en el front, backend en Express.',
    },
  },
  {
    id: 'nexo-ud',
    title: 'NexoUD',
    category: 'web app',
    areas: ['fullstack'],
    role: 'Horum Labs team.',
    type: 'project',
    image: '/uploads/nexo-ud.webp',
    live_url: 'https://nexo-ud-front.vercel.app',
    repo_url: 'https://github.com/DrkGodEater9/NEXO-UD',
    description: 'An academic planner to organize courses and schedules at Universidad Distrital.',
    summary:
      'An academic planner that helps students organize their semester: build schedules, search courses, validate prerequisites and detect conflicts before enrollment. Team project at Horum Labs.',
    tags: ['React', 'Java', 'PostgreSQL', 'Docker'],
    es: {
      role: 'Equipo de Horum Labs.',
      description: 'Planificador académico para organizar materias y horarios en la Universidad Distrital.',
      summary:
        'Planificador académico que ayuda a los estudiantes a organizar su semestre: crear horarios, buscar materias, validar prerrequisitos y detectar conflictos antes de la inscripción. Proyecto en equipo en Horum Labs.',
    },
  },
  {
    id: 'tienda-style',
    title: 'Tienda Style',
    category: 'e-commerce',
    areas: ['web'],
    role: 'Horum Labs team.',
    type: 'project',
    image: '/uploads/tienda-style.webp',
    live_url: 'https://tienda-style-three.vercel.app',
    repo_url: '',
    description: 'Minimal luxury fashion e-commerce with interactive 3D elements and fluid animations.',
    summary:
      'Minimal luxury fashion e-commerce focused on premium aesthetics. Three.js for interactive 3D elements, Framer Motion for fluid animations and React for a scalable architecture, with dynamic sections for men, women and accessories. Team project at Horum Labs.',
    tags: ['React', 'Three.js', 'Framer Motion', 'Tailwind'],
    es: {
      role: 'Equipo de Horum Labs.',
      description: 'E-commerce de moda minimalista y de lujo con elementos 3D interactivos y animaciones fluidas.',
      summary:
        'E-commerce de moda minimalista y de lujo con enfoque en la estética premium. Three.js para elementos 3D interactivos, Framer Motion para animaciones fluidas y React para una arquitectura escalable, con secciones dinámicas para hombres, mujeres y accesorios. Proyecto en equipo en Horum Labs.',
    },
  },
  {
    id: 'horum-labs',
    title: 'Horum Labs',
    category: 'website',
    areas: ['web'],
    role: 'Co-founder; built as a team.',
    year: '2026',
    type: 'project',
    image: '/uploads/horum-labs.webp',
    live_url: 'https://www.horumlabs.com',
    repo_url: 'https://github.com/DrkGodEater9/repoTeam',
    description: 'Website of the Horum Labs team: projects, members and their portfolios.',
    summary:
      'Website of Horum Labs, the development team I co-founded with classmates: a searchable repository of the team’s projects filtered by technology and author, plus a profile page for each member. The design system this portfolio is built on.',
    tags: ['React', 'JavaScript', 'CSS'],
    es: {
      role: 'Cofundador; hecho en equipo.',
      category: 'sitio web',
      description: 'Sitio del equipo Horum Labs: proyectos, miembros y sus portafolios.',
      summary:
        'Sitio de Horum Labs, el equipo de desarrollo que cofundé con compañeros: un repositorio de los proyectos del equipo con búsqueda y filtros por tecnología y autor, y una página de perfil por miembro. El sistema de diseño sobre el que está hecho este portafolio.',
    },
  },
];

export const experience: Localized<Job>[] = [
  {
    role: 'Co-founder & Software Developer',
    company: 'Horum Labs',
    company_url: 'https://horumlabs.com',
    location: '',
    start: '2026-04',
    end: '',
    content: ['Development team co-founded with classmates; one of the lead developers.'],
    highlights: [
      'Core developer of LexAI, Horum and HorumLife; built client landing pages such as VexoTry.',
      "Set up the team's Git branching and pull-request review flow and reproducible Docker Compose environments.",
    ],
    tags: ['Next.js', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Docker'],
    es: {
      role: 'Cofundador y Desarrollador de Software',
      content: ['Equipo de desarrollo cofundado con compañeros; uno de los desarrolladores principales.'],
      highlights: [
        'Desarrollador central de LexAI, Horum y HorumLife; landing pages para clientes como VexoTry.',
        'Definí el flujo de ramas en Git con revisión de pull requests y entornos reproducibles con Docker Compose.',
      ],
    },
  },
  {
    role: 'Freelance Web Developer',
    company: '',
    company_url: '',
    location: 'Remote',
    start: '2025-06',
    end: '',
    content: [
      'Websites and web apps for businesses and independent professionals, from idea to deployment: responsive landing pages with validated lead forms, appointment-booking systems with their own API, email notifications and admin panels.',
    ],
    highlights: [],
    tags: ['Next.js', 'React', 'TypeScript', 'Tailwind', 'FastAPI', 'PostgreSQL'],
    es: {
      role: 'Desarrollador Web Freelance',
      location: 'Remoto',
      content: [
        'Sitios y apps web para negocios y profesionales, de la idea al despliegue: landing pages con formularios validados, sistemas de agendamiento con API propia, notificaciones por correo y paneles de administración.',
      ],
    },
  },
];

export const certificates: Localized<Credential>[] = [
  {
    title: 'EF SET English Certificate',
    institution: 'EF SET',
    date: '2026-11',
    credential_id: 'foLFTE',
    credential_url: 'https://cert.efset.org/en/foLFTE',
    image: '/uploads/efset-english.webp',
    es: { title: 'Certificado de Inglés EF SET' },
  },
];

/** Degree, hackathons and courses. Same card format as certificates. */
export const education: Localized<Credential>[] = [
  {
    title: 'B.Sc. Systems Engineering',
    institution: 'Universidad Distrital Francisco José de Caldas',
    date: 'Grad. Jun 2029',
    hours: '7th semester (2027-1)',
    description: 'Academic projects: SimplexOptimizer (interactive Simplex Big-M solver) and Carrera Matemática (math game for primary school).',
    es: {
      title: 'Ingeniería de Sistemas',
      date: 'Grado jun. 2029',
      hours: '7.º semestre (2027-1)',
      description:
        'Proyectos académicos: SimplexOptimizer (solucionador interactivo Simplex con Gran M) y Carrera Matemática (juego de matemáticas para primaria).',
    },
  },
  {
    title: 'NASA Space Apps Challenge 2026',
    institution: 'NASA · Ipiales local event',
    date: '2026',
    image: '/uploads/burn-calendar.webp',
    description: 'Hackathon project: Colombia Burn Calendar, a wildfire calendar built on NASA satellite data, with a team of 3.',
    es: {
      institution: 'NASA · sede Ipiales',
      description: 'Proyecto de la hackatón: Colombia Burn Calendar, un calendario de incendios con datos satelitales de la NASA, en equipo de 3.',
    },
  },
];

export const researchProfiles: Localized<ResearchProfile>[] = [
  { type: 'scholar', url: '', label: '' },
  { type: 'orcid', url: '', label: '' },
  { type: 'cvlac', url: '', label: '' },
];

export const research: Localized<ResearchItem>[] = [];
