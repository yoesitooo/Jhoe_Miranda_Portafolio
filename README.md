# Jhoe Miranda — Portafolio

![CI](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/actions/workflows/ci.yml/badge.svg)
![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)

Portafolio personal y hoja de vida en línea, bilingüe (EN/ES), con la identidad de marca de [Horum Labs](https://horumlabs.com).

**🔗 En vivo: [jhoe-miranda-devv.vercel.app](https://jhoe-miranda-devv.vercel.app)** · CV: [inglés](https://jhoe-miranda-devv.vercel.app/cv) · [español](https://jhoe-miranda-devv.vercel.app/cv/es)

> **🇬🇧 In English:** personal portfolio and online CV of Jhoe Miranda, junior software developer (backend & full-stack, TypeScript and Python) and co-founder of Horum Labs. Projects, experience, certificates and contact, in English and Spanish, with the CV downloadable in both languages.

![Vista previa de la página de proyectos](docs/preview.webp)

## Qué tiene

- **Inicio** con foto, disponibilidad, enlaces y botón para descargar el CV en el idioma activo.
- **Proyectos** con filtros (full-stack, IA, backend, web), portada, stack y un diálogo con el resumen, el rol, el año y las cifras clave, más enlaces a la demo y al repositorio.
- **Experiencia**, **certificados**, **educación**, **investigación** y **contacto** (con la hoja de vida en PDF).
- Cambio de idioma EN/ES que se recuerda entre visitas. En la primera visita se usa el idioma del navegador.
- **Vistas previas al compartir:** cada página y cada proyecto tiene su título, descripción e imagen para LinkedIn, WhatsApp y Google. También hay sitemap, robots.txt y datos estructurados (schema.org `Person`). Ver [`plugins/seo.ts`](plugins/seo.ts).
- Detalles de la marca Horum: un borde de luz animado en canvas con el color del autor, una linterna que sigue al cursor, navegación de vidrio con una píldora que se desliza, un carrusel de tecnologías y tarjetas con inclinación 3D.
- Respeta `prefers-reduced-motion` y tiene barra de navegación inferior en móvil.

## Stack

React 19 · React Router 7 · TypeScript (estricto) · Vite · CSS puro (sin frameworks de UI).

## Editar el contenido

Todo el contenido está en **[`src/content/data.ts`](src/content/data.ts)**: perfil, redes, stack, proyectos, experiencia, certificados, cursos e investigación. Se escribe en inglés y cada entrada puede tener un bloque `es` con solo los campos que cambian en español.

| Qué | Dónde |
|---|---|
| Portadas de proyectos y certificados | `public/uploads/` (WebP 16:9, 1280 px). Opcional: una miniatura de 640 px con el mismo nombre y `-640` (p. ej. `lexai-640.webp`), que es la que cargan las tarjetas |
| Imágenes para compartir | `public/og/<id-del-proyecto>.jpg` (1200×630) y `public/og.png` |
| Hoja de vida en PDF | `public/cv/` (`cv_url` en `data.ts`, una por idioma) |
| Textos de la interfaz | `src/i18n/strings.ts` |
| Secciones y sus títulos | `src/lib/sections.ts` |
| Color del borde de luz | `author_theme` en `data.ts` |

## Correr en local

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + build de producción en dist/
npm run preview    # sirve dist/
```

## Links para mandar

| Link | Abre |
|---|---|
| `/` | El portafolio, en el idioma del navegador |
| `/?lang=es` · `/?lang=en` | El portafolio en ese idioma (sirve con cualquier ruta) |
| `/cv` · `/cv/es` | La hoja de vida en PDF, en inglés o en español |
| `/proyectos/<id>` | Un proyecto abierto directamente, p. ej. `/proyectos/lexai` |

## Despliegue (Vercel)

1. En [vercel.com/new](https://vercel.com/new), importa este repositorio. Vercel detecta **Vite**, así que no hay que configurar nada.
2. **Deploy.** Cada push a `main` vuelve a desplegar.
3. Opcional: en el proyecto, abre **Analytics** y pulsa **Enable** para ver las visitas. La analítica no usa cookies.

[`vercel.json`](vercel.json) tiene las redirecciones de `/cv` y envía cualquier otra ruta a la app. Las URLs absolutas de las vistas previas salen de `VERCEL_PROJECT_PRODUCTION_URL`, que Vercel define solo. Con un dominio propio, define `SITE_URL=https://tudominio.com` en las variables de entorno.

## Automatizaciones

- **CI** ([`ci.yml`](.github/workflows/ci.yml)): typecheck y build en cada push y en cada pull request.
- **Links** ([`links.yml`](.github/workflows/links.yml)): cada lunes revisa que funcionen todas las demos, repos y perfiles enlazados. Si alguno se cae, GitHub te avisa por correo.

## Créditos

Diseño basado en el sistema visual de Horum Labs y en el portafolio de [Alexander Morales](https://github.com/DrkGodEater9).
