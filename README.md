# Jhoe Miranda — Portafolio

![CI](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/actions/workflows/ci.yml/badge.svg)
![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)

Portafolio personal y hoja de vida en línea, bilingüe (EN/ES), con la identidad de marca de [Horum Labs](https://horumlabs.com).

> **🇬🇧 In English:** personal portfolio and online CV of Jhoe Miranda, junior software developer (backend & full-stack, TypeScript and Python) and co-founder of Horum Labs. Projects, experience, certificates and contact, in English and Spanish, with the CV downloadable in both languages.

![Vista previa de la página de proyectos](docs/preview.webp)

## Qué tiene

- **Inicio** con foto, enlaces y botón para descargar el CV en el idioma activo.
- **Proyectos** con portada, stack y un resumen detallado en un diálogo, más enlaces a la demo y al repositorio.
- **Experiencia**, **certificados**, **cursos**, **investigación** y **contacto**.
- Cambio de idioma EN/ES que se recuerda entre visitas.
- Detalles de la marca Horum: un borde de luz animado en canvas con el color del autor, una linterna que sigue al cursor, navegación de vidrio con una píldora que se desliza, un carrusel de tecnologías y tarjetas con inclinación 3D.
- Respeta `prefers-reduced-motion` y tiene barra de navegación inferior en móvil.

## Stack

React 19 · React Router 7 · TypeScript (estricto) · Vite · CSS puro (sin frameworks de UI).

## Editar el contenido

Todo el contenido está en **[`src/content/data.ts`](src/content/data.ts)**: perfil, redes, stack, proyectos, experiencia, certificados, cursos e investigación. Se escribe en inglés y cada entrada puede tener un bloque `es` con solo los campos que cambian en español.

| Qué | Dónde |
|---|---|
| Portadas de proyectos y certificados | `public/uploads/` (WebP, 16:9) |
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

## Despliegue

Pensado para Vercel: [`vercel.json`](vercel.json) redirige todas las rutas a `index.html` para que funcione el enrutado del lado del cliente. Framework preset: **Vite**.

## Créditos

Diseño basado en el sistema visual de Horum Labs y en el portafolio de [Alexander Morales](https://github.com/DrkGodEater9).
