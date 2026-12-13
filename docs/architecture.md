# Auditoría de arquitectura · d8b551e

## Flujo actual

SPA con React 19, React Router 7, TypeScript estricto, Vite 8 y CSS global. `src/main.tsx` monta StrictMode, LangProvider, BrowserRouter y Layout, además de Vercel Analytics. Las páginas se importan de forma estática. No hay una dependencia 3D ni un gestor externo de estado. La compilación actual cubre el enrutamiento y las vistas previas sociales requeridas. Conservar este sistema evita reescribir rutas y despliegue.

`src/content/types.ts` define Localized<T> y los modelos. `data.ts` mantiene los hechos en inglés con campos parciales es. LangProvider combina esos campos y expone contenido, traducciones de strings.ts y títulos de sections.ts. Prioridad inicial de idioma en orden descendente: parámetro lang, preferencia local, navegador. Actualiza html.lang. Las rutas permanecen en español.

## Inventario verificable

| Ruta y página | Contenido y comportamiento que preservar |
| --- | --- |
| / · Home | Jhoe Miranda, avatar remoto, disponibilidad, presentación, proyectos, CV, GitHub, LinkedIn, carrusel de 24 tecnologías y accesos a seis secciones. |
| /proyectos · ProjectsPage | 13 proyectos. Todos, fullstack 4, IA 5, backend 2 y web 5. Un proyecto admite varias áreas. Mantener recuentos, imágenes, etiquetas y enlaces disponibles. |
| /proyectos/:projectId | El ID abre ProjectDialog con resumen, rol, año, resultados y enlaces según disponibilidad. ID desconocido vuelve al listado con replace. |
| /experiencia · ExperiencePage | Dos entradas, cofundación y desarrollo en Horum Labs y desarrollo web freelance. Conservar rangos, ubicación, logros y tecnologías. |
| /certificados · CredentialPages | EF SET English Certificate. Conservar detalle y verificación cuando exista URL. |
| /educacion · CredentialPages | Ingeniería de Sistemas y NASA Space Apps Challenge 2026. /cursos redirige aquí en Router y Vercel. |
| /investigacion · ResearchPage | Cero publicaciones. Scholar, ORCID y CvLAC sin URL. Conservar estados vacíos, filtros de ponencias y artículos, soporte de DOI, documentos y certificados. |
| /contacto · ContactPage | GitHub, LinkedIn, X, web, correo y CV localizado. NotFoundPage ofrece retorno al inicio para rutas desconocidas. |

Identificadores públicos que deben permanecer estables, en orden de origen:

```text
lexai                 specforge                relevo
horum-booking         horumlife                sdd-ecosystem
lexco                 colombia-burn-calendar   vexo-try
odontologia-yohanna-miranda                    nexo-ud
tienda-style          horum-labs
```

## Reutilización y riesgos

- Layout conserva la clave del primer segmento al abrir un proyecto. Mantener el listado montado y comprobar filtro, scroll, cierre y navegación atrás. Nav, BottomNav y Footer comparten navegación. Reutilizar Icon, ui, Credentials, Projects y TagCarousel antes de duplicar componentes.
- Dialog usa dialog nativo. DocDialog añade apertura y descarga. El registro de modales de src/lib/modal.ts comunica modalchange y data-modal. Pausar también cualquier escena futura mientras haya un diálogo.
- src/styles.css concentra estilos, foco visible, movimiento reducido y cortes a 1180, 880, 640 y 480 px. Aislar nuevas reglas por sección para evitar efectos globales. Revisar EdgeGlow, Flashlight e inclinación antes de sumar más animación.
- vite.config.ts activa React y plugins/seo.ts. El plugin produce HTML con metadatos por ruta, sin prerenderizar el cuerpo. Genera Open Graph, Twitter, Person y robots. Las URL canónicas y el sitemap requieren SITE_URL o VERCEL_PROJECT_PRODUCTION_URL. El idioma inicial de los metadatos es inglés incluso con ?lang=es.
- Las rutas se mantienen en main.tsx, sections.ts y el plugin SEO. Verificar paridad al cambiar cualquiera. Probar en una vista previa de Vercel que la reescritura SPA entregue metadatos específicos al abrir enlaces directos. vercel.json redirige /cv y /cv/en al PDF inglés y /cv/es al español.
- No hay script test. CI ejecuta npm ci y build con Node 24 en PR y pushes a main. El flujo Links revisa enlaces semanalmente, manualmente y en PR con cambios en contenido.

## Evolución propuesta

Mantener el DOM como fuente de lectura e interacción. Usar la ruta como identificador de capítulo. Separar movimiento en src/motion y escena en src/experience solo al aprobar sus prototipos. Cargar la escena bajo demanda con límite de errores y alternativa estática. Comparar coste de descarga, tiempo de cuadro y respuesta al abrir diálogos frente a la base registrada en [progreso](progress.md). Desactivar el módulo si interfiere con la lectura o navegación.
