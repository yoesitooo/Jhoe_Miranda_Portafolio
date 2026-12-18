# Auditoría de arquitectura · d8b551e

## Fase 06 · Recorrido continuo

El inicio conserva React Router y el contenido localizado. En Experience, [Home](../src/pages/Home.tsx) reserva altura para la secuencia desde el primer render. CSS sticky mantiene la composición durante el desplazamiento nativo. ScrollTrigger mide la distancia desde el momento en que la portada completa cabe en pantalla hasta que sale la guía. No hay captura de rueda, temporizador de navegación ni salto forzado. Los textos y proyectos son HTML.

El progreso normalizado pasa por el atributo `data-progress` de la superficie. El motor amortigua la distancia según el tiempo entre cuadros y admite invertir el recorrido en cualquier punto. El primer plano ocupa 0–40 %, Infrastructure 30–71 % e Intelligence 61–100 %. En las dos superposiciones, [dissolve](../src/experience/dissolve.ts) copia el color del plano saliente a una textura de GPU y compone el entrante con una máscara espacial. Se conserva un único contexto. Al retroceder se reutilizan las geometrías preparadas. Se liberan al desmontar.

La compilación pública usa [portrait.ts](../src/experience/portrait.ts). Para la revisión local, [journey.mjs](../tools/fragmented/journey.mjs) sustituye el adaptador al compilar y escribe en un directorio hermano fuera del repositorio. El navegador solicita una sola variante, con posiciones normalizadas a 16 bits, normales a 8 bits e índices reordenados mediante Meshopt. El verificador compara las poses y todos los triángulos orientados con los originales cuantizados. La política del visor permite decodificación WASM local. El servidor escucha solo en loopback y rechaza solicitudes de otros sitios. No compartir el puerto ni distribuir la carpeta.

La alternativa estática deja los encabezados y las descripciones en el flujo del documento. Professional no monta el lienzo de portada. Para volver al comportamiento anterior, el punto de comparación es 69f6109 y las herramientas de la fase 05 siguen disponibles por separado.

## Decisión de fase 05 · Three.js directo

Las consultas a npm confirmaron versiones de React Three Fiber 9 compatibles con React 19 y versiones de Drei 10 compatibles con Fiber 9. Se eligió Three.js 0.180.0 y tipos de la misma versión. Los tres estudios tienen un solo lienzo visible, shaders propios y uno o dos envíos de dibujo por cuadro en su estado inicial. No se requiere reconciliación de un árbol de objetos 3D ni controles externos. Si la composición futura requiere nodos declarativos compartidos, se puede reevaluar Fiber detrás del mismo componente.

- [Stage](../src/experience/Stage.tsx) monta un póster y carga el [motor](../src/experience/runtime.ts) por importación dinámica solo en Experience con movimiento permitido. Cada estudio se carga por separado. El modo Professional normal conserva su figura editorial de la fase 03.
- El motor recibe una señal de cancelación. Un ResizeObserver adapta la perspectiva al contenedor. IntersectionObserver, visibilitychange y los eventos del diálogo suspenden el bucle. La resolución se acota por densidad del dispositivo y se reduce tras varios cuadros lentos. El hilo de React solo recibe cambios de estado.
- Identity usa el progreso de ScrollTrigger y la posición del puntero. Las vistas locales usan un control nativo de cámara. El tiempo animado se suspende al pausar. La pérdida de contexto conserva el póster y permite reintentar con un lienzo nuevo.
- La limpieza cancela los cuadros y desconecta observadores, eventos, instancias, geometrías, materiales, texturas y contexto. Para retirar el prototipo se puede conservar únicamente el póster y eliminar la importación del motor. El contenido HTML no depende de WebGL.

El inventario siguiente describe la base histórica anterior al prototipo.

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
