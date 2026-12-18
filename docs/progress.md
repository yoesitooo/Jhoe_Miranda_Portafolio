# Registro de progreso

## Fase 07 · Candidato de revisión

El propietario aprobó la fase 06 y autorizó el [Issue #6](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/issues/6). Al inicio, feat/cinematic-portfolio coincidía con origin en b70ac13, sin cambios locales ni PR abiertas. La decisión de publicación facial sigue pendiente.

- Integración revisó los resultados de las fases anteriores, el recorrido, los enlaces y la separación de builds. Dirección visual revisó los siete capítulos y Professional. Rendimiento intervino en Three.js, GSAP y la liberación de recursos. QA revisó seguridad, teclado y accesibilidad.
- [Auditoría](phase-07/README.md), [mediciones](phase-07/metrics.md) y [procedimiento de producción y reversión](phase-07/release.md). Los archivos privados de revisión se mantienen fuera del proyecto.
- La primera iteración conservaba una pausa de rasterización de hasta 180 ms entre presentaciones. Al precalcular las sombras editoriales se pasó de 28 pérdidas en cuatro primeras idas de la fase 06 a una en las cuatro finales. Media del compositor de 54,85 a 56,56 FPS en RTX 4060. Persisten tareas largas al abrir. No se certifican 60 FPS.
- La repetición de 15 ciclos sin retener referencias de automatización mantuvo 778 nodos y 250 escuchas. Pasaron build, SEO, regresión, movimiento, escenas, accesibilidad y continuidad. Antigravity revisó cuatro de las 33 capturas públicas. La grabación privada de 37,30 s se decodificó completa sin intervalos negros detectados de 150 ms o más.
- Pendientes de revisión humana, pantalla y móvil físicos, lectura audible, destinos externos, contraste sobre partículas y decisión explícita sobre la publicación facial. El candidato queda para revisión en borrador, sin fusión ni despliegue autorizado.
- [PR #7](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/pull/7) abierta en borrador. Vercel generó dos previews automáticas del código público en f5d71f6. Se añadió una exclusión de la rama para los siguientes pushes. Se corrigieron 16 hallazgos de SonarCloud en herramientas y pruebas. Se repitieron regresión, movimiento y verificación geométrica, con rechazo explícito de un destino de empaquetado dentro del repositorio.

## Fase 06 · Integración narrativa

El propietario aprobó la fase 05 y autorizó el [Issue #5](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/issues/5) sobre 69f6109. Rama feat/cinematic-portfolio sin divergencia al iniciar. Sin PR abiertos. La máscara continúa bajo autorización exclusivamente local.

- Integración conectó el inicio, las explicaciones de Relevo y SpecForge, los proyectos, la trayectoria y el contacto. El agente de movimiento implementó una única guía de desplazamiento reversible con GSAP y ScrollTrigger. El agente 3D coordinó cámaras, mezclas, resolución y liberación de recursos. QA midió en Chrome sobre la RTX 4060, con trazas del compositor, separando la grabación de las mediciones.
- Los GLB de 14 y 21 piezas pasaron de 1 687 092 y 1 777 764 bytes a 401 032 y 428 696 bytes. Se verificaron poses y triángulos orientados después de cuantizar. Solo se solicita la variante elegida. La copia privada permite WebAssembly para el decodificador y usa un póster de 16 kB. La máscara original coincide con su respaldo.
- Antigravity revisó cuatro capturas de la versión pública en dos tamaños. Se corrigieron el corte del degradado inferior, el contraste de la estela contra el título y la separación en móvil. Integración revisó las capturas de seguimiento. Las referencias personales no se compartieron con Antigravity.
- [Informe de rendimiento, controles y límites](phase-06/metrics.md). La primera pasada detectó una tarea de 75 ms. Se separó la compilación de shaders de la carga de búferes. En la última prueba no hubo tareas largas durante los tres tramos medidos. Persisten pérdidas en el primer avance de escritorio y trabajo inicial antes de empezar a desplazar. No se certifican 60 fps físicos.
- Pasaron la compilación TypeScript/Vite, 20 páginas SEO, regresiones ES/EN, GSAP, contextos WebGL, ancho de pantalla, alternativas estáticas y limpieza. La prueba de continuidad cubrió 1440 × 900, 768 × 1024, 390 × 844, 320 × 600 y 568 × 320. En horizontal se desplazó primero hasta el lienzo para activar la observación de visibilidad. Cinco ciclos de montaje mantuvieron 39 listeners globales. Vite conserva los avisos de extensión en la configuración y de tamaño del módulo 3D diferido.
- Grabación privada de ida y regreso en Chrome. FFmpeg decodificó 1125 fotogramas H.264, 1440 × 900 a 30 fps, 37,5 s, sin intervalos negros de 150 ms en el control automático. No representa la cadencia del monitor. El vídeo y los modelos permanecen fuera de Git.

La fase 06 queda entregada para revisión. Sin fusión, despliegue ni inicio de fase 07.

## Cierre técnico de fase 05 · Fragmented Identity

El propietario aprobó Máscara 01 y autorizó su uso en una revisión local de Experience. La publicación del modelo sigue pendiente de permiso expreso. [Issue #4](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/issues/4). Base a42b7c3.

- Se verificó el respaldo mediante SHA-256. Los cortes de la primera prueba dejaron bordes abiertos. Se corrigió el procedimiento cortando la superficie antes de cerrar cada reverso. Los dos GLB finales pasaron el recuento de dos caras por arista tras reunir posiciones coincidentes.
- Una celda central amplia protege las facciones. Se eligieron 14 piezas para el primer pase y 21 para comparar el ritmo de las juntas exteriores. La revisión del parecido y de la mandíbula en movimiento corresponde al propietario.
- La secuencia de 16 s utiliza poses de reposo, trayectorias escalonadas y un avance normalizado reversible. Termina con una abertura entre dos filas. No se vinculó al desplazamiento ni se modificó Infrastructure.
- El [visor privado](../tools/fragmented/preview.mjs) sustituye Identity durante una compilación separada. La compilación normal conserva la escultura provisional. Sin cambios de contenido, rutas, dependencias o producción. No subir la carpeta de salida, los datos de entrada, las capturas ni el vídeo.
- Pasaron npm run build, regression.cjs y motion.cjs. Chrome local reprodujo ambos modelos. Tras retroceder y regresar al mismo tiempo, la captura del lienzo ensamblado coincidió píxel por píxel. En 1440 × 900 se midieron 56 callbacks de animación por segundo durante 2,5 s, una llamada en el pase principal y contadores de geometrías y texturas en cero al cambiar de estudio. Se verificó el ancho emulado de 390 px, la alternativa estática y Professional. Sin medición de VRAM ni teléfono físico.
- La inspección automática cubrió encuadre y exposición por muestreo. FFmpeg decodificó los 480 fotogramas de la grabación local H.264 a 30 fps. El vídeo usa pasos fijos del visor y no mide el rendimiento en vivo.
- Los GLB pesan 1,69 y 1,78 MB sin comprimir. Se priorizó el relieve en esta revisión y queda pendiente alcanzar 1 MB antes de considerar distribución pública. Vite advierte del tamaño del módulo Three.js diferido en la compilación privada y de importaciones sin extensión en la configuración existente.

Fase 05 finalizada técnicamente. Fase 06 detenida.

## 2026-12-17 · Corrección de fase 05 · Fragmented Identity

Sobre 6dd1230, [Issue #4](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/issues/4). El propietario pidió sustituir el tratamiento realista por piedra fragmentada. Se conserva el original y se separa la revisión privada del sitio. El agente de visor preparó Three.js y GSAP. Integración preparó los cortes, iluminación, exportación y pruebas.

- Se descartaron los primeros cortes con bordes abiertos. La envolvente unificada y las intersecciones booleanas de celdas Voronoi en Blender 5.3 produjeron 12, 30 y 46 piezas cerradas. Se corrigió el encuadre de tres cuartos.
- Chrome sin conexión cargó tres variantes y nueve imágenes. Se probaron los cinco estados y el inicio de reproducción. Una llamada en el pase principal por variante con BatchedMesh, sin incluir sombras. A 390 px de ancho no se detectó desbordamiento. Estos datos no certifican FPS, memoria física ni rendimiento en teléfono.
- Solo se publican herramientas y documentación. Sin cambios en src, public o dependencias de la aplicación. La evaluación de parecido, la elección y cualquier uso público quedan pendientes. Fase 06 detenida.

## 2026-12-15 · Fase 05 · Prototipos 3D

- [Issue #4](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/issues/4) aprobado sobre 32c791e, rama feat/cinematic-portfolio verificada sin divergencias antes y después de la pausa. Se conservaron roadmap, datos, rutas, PDF y configuración de producción.
- Tres agentes trabajaron en archivos separados de Identity, Infrastructure e Intelligence. La cuota interrumpió la revisión adicional del agente de Intelligence después de escribir su módulo. Integración revisó su código y las tres escenas en Chrome, implementó el motor, su conexión con GSAP y los respaldos. Antigravity no se encontró disponible.
- Identity se publica con escultura abstracta provisional y cuatro vistas. La revisión de material personal queda fuera del repositorio. Los otros dos estudios se habilitan por parámetros en loopback. [Grabación, capturas, métricas y reproducción](phase-05/README.md).
- Se eliminaron títulos incrustados en los primeros pósteres, se ajustaron el contraste arquitectónico, la luz de las partículas y el espacio para controles en móvil. En una repetición de navegación rápida, un efecto de ruta podía cerrar el índice recién abierto. Se sustituyó por cierre directo al elegir enlace y escucha del historial.
- Build y comprobación de 20 HTML SEO correctos. Tras el ajuste de navegación pasaron dos corridas completas de 11 grupos, con 13 enlaces de proyecto y ambos CV. La prueba de movimiento registró 39 oyentes globales estables durante cinco ciclos. Las nueve combinaciones de escenas y tamaños pasaron las comprobaciones de recursos y recuperación de WebGL. Se probaron el respaldo estático y el servidor de desarrollo en perfil limpio.
- En escritorio las escenas registraron 56,5–56,8 fps sobre la RTX 4060, por debajo de los 60 fps buscados. Pendientes mediciones de VRAM real, teléfonos físicos, lector de pantalla y zoom nativo. Continúa la advertencia de Vite sobre las extensiones del futuro cargador. Sin bloqueos para revisar el prototipo público.
- Fase 06 pendiente de autorización expresa. Sin fusión ni publicación en producción.

## 2026-12-13 · Fase 04 · Movimiento y regresión

- [Issue #3](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/issues/3) autorizado. Base f642d85 sincronizada, sin divergencia. Revisados los dos issues anteriores, el protocolo y la dirección de arte. Sin comentarios en #3 ni PR abiertos al inicio.
- Editorial trabajó en Home y sus estilos. Movimiento implementó la secuencia. QA convirtió la prueba temporal en regresión versionada. Integración añadió el controlador, retorno de foco, pausa, mediciones y grabación. [Evidencias, reproducción y tabla completa](phase-04/README.md).
- GSAP 3.15.1 fijado y verificado con npm ls, lockfile e integridad del registro. Carga diferida en Experience. La selección de proyectos conserva contenido original y rutas. No se incorporaron WebGL ni cambios de producción.
- Se corrigió el 404 local de Vercel Analytics omitiendo su montaje solo en loopback. Una prueba rápida detectó que Escape cerraba el diálogo antes del regreso de Router. Ahora se cancela el cierre nativo y se libera el modal al desmontar. Pasaron los 11 grupos y la prueba de cinco ciclos de limpieza en la compilación final.
- En el servidor de desarrollo, la primera comprobación no observó el indicador dentro del plazo. Al repetirla pasó la secuencia completa y se mantuvieron 39 oyentes globales en los cinco ciclos. La compilación de producción tuvo 36 estables. Se verificaron 20 títulos únicos, URL canónicas, sitemap, presencia de JSON-LD, imágenes sociales y portadas.
- Build correcto, JS/CSS base 106,50/6,51 kB gzip, módulo adicional 45,09 kB. Experience alcanzó 56,5 fps en escritorio y 56,4 en móvil emulado. El objetivo de escritorio de 60 fps queda pendiente en hardware real. Persiste el aviso de extensiones del cargador nativo futuro de Vite. Sin pruebas físicas, lector de pantalla ni zoom real al 200 %.
- Entrega en feat/cinematic-portfolio. Servidor local en 127.0.0.1:5173. Fase 05 en espera de aprobación expresa.

## 2026-12-13 · Fase 03 · Prototipo editorial

- [Issue #2](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/issues/2) aprobado. Revisados Issue #1, instrucciones y documentos precedentes. Sin comentarios en #2 ni PR abiertos al inicio. Base 0620928 sincronizada en feat/cinematic-portfolio. **Experience predeterminado también en móvil**, por decisión del propietario.
- Editorial implementó Home y los SVG. Interacción implementó Layout, selector persistente, salto al contenido, idioma e índice. QA preparó la automatización temporal. Integración ajustó tokens, catálogo, historial y filtros, ejecutó las pruebas y revisó capturas. [Galería y acceso local o por SSH privado](phase-03/README.md).
- Chrome local con playwright-core aislado en node_modules, sin cambios en manifiesto ni lockfile. Pasaron las cuatro combinaciones de 1440 × 900 y 390 × 844 en ES/EN. Se comprobó primera visita, cambio con flechas, recarga, índice, cambio de idioma, dos PDF, cinco filtros, apertura de Relevo, cierre con Escape, retorno de foco y filtro y cierre con botón.
- Pasaron los 13 enlaces directos en Professional, ID inválido, /cursos, ruta desconocida y simulación de almacenamiento bloqueado. En ES se recorrieron las siete páginas en ambos modos con movimiento reducido, incluidos diálogos de educación y certificados, a 320 × 720 y 720 × 450 DPR 2 sin desbordamiento horizontal detectado. Este último aproxima el área disponible al 200 % de 1440 × 900. No se usó zoom real, lector de pantalla ni dispositivo físico.
- Durante integración se corrigió una llamada obsoleta a ProjectCard. Una ejecución leyó el recuento antes de estabilizarse la navegación. Se añadió espera explícita al cierre y al listado. Última corrida completa con ocho grupos aprobados, cero fallos y cero excepciones de página.
- npm run build pasó con SITE_URL del README. Vite 8.4.0, 49 módulos. JS gzip 104,71 kB frente a 106,95 y CSS gzip 5,97 kB frente a 5,83. Ambos modos comparten paquete y cumplen los límites de 125 y 10 kB. Sin GSAP ni JS 3D. Persiste el aviso sobre extensiones para el futuro cargador nativo de Vite.
- Se comprobaron títulos únicos, canonical, mapa del sitio, presencia de JSON-LD e imágenes OG en las 20 páginas generadas y las 13 portadas locales. Sin cambios de datos, traducciones existentes, PDF, configuración SEO o despliegue. No se probaron redirecciones en producción ni rendimiento en campo.
- Sin bloqueos abiertos. Fase 04 pendiente de revisión visual y aprobación expresa.

## 2026-12-13 · Fase 02 · Entrega para revisión

- Autorización expresa del propietario. Base c3bf956 en feat/cinematic-portfolio. Consultados [Issue #1](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/issues/1), instrucciones y flujos del repositorio. Sin comentarios ni PR abiertos en la consulta inicial.
- Editorial entregó [A](phase-02/hero-a.svg) y [B](phase-02/hero-b.svg). Movimiento entregó [seis capítulos y mapa de rutas](phase-02/storyboard.md). 3D entregó [script](phase-02/blender/infrastructure.py) y [render](phase-02/blender/infrastructure.jpg). Integración revisó los recursos, las etiquetas de los proyectos, las cuatro capturas y la [propuesta visual](art-direction.md).
- Recomendación pendiente de decisión del propietario: B como acceso Professional predeterminado y A como Experience opcional. Fotografía definitiva pendiente de autorización. Los wireframes usan geometría temporal. No se implementaron controles ni escenas en la aplicación.
- Chrome local sobre vite preview con ?lang=es y ?lang=en. Escritorio 1440 × 900. El ancho mínimo de ventana recortó la primera toma móvil. Se repitió en marco de 390 × 844 con movimiento reducido para evitar capturar la transición. PNG del área de página, sin interfaz privada. Son vistas responsive de inicio, no pruebas en dispositivos físicos.
- Blender 5.3, Cycles CPU, 10 muestras, 6,1 s. JPG 1280 × 720 de 101 510 bytes. Aviso de caché de extensiones sin efecto sobre la salida. No se instalaron dependencias.
- npm run build pasó con SITE_URL del README. Vite 8.4.0, 48 módulos, JS 106,95 kB y CSS 5,83 kB gzip. Persiste el aviso de importaciones de la fase 01. Métricas de campo, navegación interactiva del futuro selector y rendimiento WebGL pendientes de prototipo.
- Sin bloqueos técnicos abiertos. Entrega limitada a docs. Fase 03 en espera de aprobación expresa.

## 2026-12-13 · Fase 01 · Integración y auditoría

- Solicitud del propietario en conversación. Revisados README y flujos CI y Links. La búsqueda de tareas abiertas en GitHub no devolvió resultados. No existía AGENTS.md en la base.
- Directorio inicial con .git sin commits ni cambios. Recuperado origin/main de [GitHub](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/commit/d8b551ecc677c4e5933dce8db2c27188ee3e94c1). Rama de entrega local y destino remoto [feat/cinematic-portfolio](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/tree/feat/cinematic-portfolio). Sin fusión.
- Decisión aprobada para esta fase: conservar React, Vite, TypeScript y Router. Alcance limitado a seis documentos. Sin cambios visuales, de hechos o dependencias declaradas. [Auditoría e inventario](architecture.md) y [concepto provisional](art-direction.md).
- Windows, Node 24.14.0 y npm 11.9.0. La red restringida bloqueó la primera descarga. Reintento autorizado de `npm install --ignore-scripts --no-audit --no-fund --no-save` con caché dentro de node_modules completado. Manifiesto y lockfile intactos.
- `npm run build` con SITE_URL=https://jhoe-miranda-devv.vercel.app pasó tsc y Vite 8.4.0. JS 334,28 kB (106,95 gzip), CSS 26,89 kB (5,83 gzip). Se verificaron 20 títulos distintos, URL en HTML y sitemap, presencia de JSON-LD, imágenes OG locales, robots y cabeceras PDF de ambos CV.
- Advertencia sin bloqueo actual: el futuro cargador nativo de Vite requerirá extensiones explícitas en las importaciones de plugins/seo y src/content/data. Revisar antes de actualizar Vite.
- Límites: sin suite test declarada. No se certifican interacción en navegador, accesibilidad, enlaces externos ni despliegue remoto con esta compilación. Investigación contiene cero publicaciones y tres perfiles sin URL. Mantener ese estado hasta recibir datos autorizados.
- [Fase 02](roadmap.md) en espera de aprobación expresa. Consultar nuevamente GitHub antes de iniciar.
