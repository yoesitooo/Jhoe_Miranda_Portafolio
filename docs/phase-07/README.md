# SYSTEMS / IN MOTION · Candidato de revisión

[Issue 6](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/issues/6) · [Dirección y composición](design.md) · [Mediciones](metrics.md) · [Accesibilidad y seguridad](accessibility.md) · [Publicación y reversión](release.md)

La base de comparación es b70ac13. La versión pública usa la escultura abstracta identificada como provisional. La revisión del viaje personal se realiza exclusivamente en la máquina del propietario. El vídeo privado sirve para revisar composición y narrativa. Las métricas se tomaron en ejecuciones independientes de la grabación.

## Decisiones de integración

El recorrido enlaza el gesto de apertura, el ensamblaje, la perspectiva de Infrastructure y el campo de Intelligence. Un mismo valor normalizado alimenta las cámaras y el texto. Se conservan el desplazamiento nativo, la vuelta atrás y el paso al catálogo sin esperar a que termine una película. La selección explica qué resuelve cada proyecto. La trayectoria conduce al cargo preciso y el cierre permite contactar directamente. Professional conserva la navegación directa sin el coste del recorrido.

| Prioridad | Hallazgo | Intervención y comprobación |
|---|---|---|
| Alta | La primera ida pierde cuadros aunque la media parezca estable | Preparar programas por etapas, consultar enlace paralelo si está disponible, precalentar los dos planos siguientes y la mezcla. Comprobar la traza del compositor además de rAF. |
| Alta | El arranque coincidía con desplazamiento y carga de recursos | Aplazar el contexto fuera de pantalla, dividir tareas de preparación, conservar el póster y evitar una actualización duplicada de ScrollTrigger. Registrar por separado pintura inicial y primer dibujo. |
| Alta | El foco podía quedar en el contenido anterior y había controles anidados | Corregir destino del foco y estructura de credenciales. Probar teclado, diálogos y retorno. |
| Alta | Los comandos visuales y los textos secundarios perdían contraste | Reforzar contraste y añadir pausa con lista estática para las tecnologías. Mantener la alternativa sin WebGL. |
| Media | La resolución bajaba de forma persistente | Recuperarla por pasos después de cuatro segundos estables. Evitar recalcular sombras en reposo. Conservar BatchedMesh, iluminación, antialiasing y geometría. |
| Media | Apellido y composición de Intelligence competían en tableta | Ajustar escala y zona de sombra. Queda una estela recortada en el borde superior vertical. |
| Media | Las fichas, fechas y filtros ofrecían poco contexto | Descripciones de los tres destacados, contador anunciado, meses localizados y enlaces de trayectoria con foco. |
| Media | Faltaban cabeceras de seguridad | CSP, restricciones de marcos y permisos, política de referencia y MIME en vercel.json. Validación local con cabeceras inyectadas. |
| Media | Destinos externos inaccesibles | Ocultar enlaces rotos de repositorio y conservar las fichas y demos verificadas. Etiquetar los enlaces según el destino real. |
| Baja | Advertencias de Vite | Extensiones explícitas y separación del núcleo de Three.js para caché independiente. El reparto en archivos no implica menos bytes totales. |

## Integridad y enlaces

26 destinos externos del contenido consultados anónimamente. 20 respuestas HTTP 200, cinco 404 y una 999 de LinkedIn. Un 200 acredita respuesta, no calidad ni acceso autenticado. Se conserva LinkedIn para verificación humana. HorumLife, SDD-Ecosystem-core, LexCO y repoTeam devolvieron 404 en GitHub. Pueden ser privados. Se omiten sus botones externos sin inventar sustitutos. El perfil de autor de Horum Labs también devolvió 404. El enlace de la empresa lleva a su página principal verificada y se excluyó el perfil caído de sameAs.

La excepción está en src/lib/availability.ts y en la generación SEO. Quitar las excepciones cuando los destinos originales vuelvan a responder y repetir las pruebas. No se editaron los datos de origen, los PDF, los 13 registros, los identificadores ni las biografías. No se completaron perfiles de investigación sin URL.

## Evidencia pública

| Pantalla | Identity | Infrastructure | Intelligence | Proyectos | Trayectoria | Contacto | Professional |
|---|---|---|---|---|---|---|---|
| 1440 | [Ver](screens/1440-0.jpg) | [Ver](screens/1440-0.5.jpg) | [Ver](screens/1440-0.86.jpg) | [Ver](screens/1440-folio-work.jpg) | [Ver](screens/1440-trajectory.jpg) | [Ver](screens/1440-connection.jpg) | [Ver](screens/1440-professional.jpg) |
| 768 | [Ver](screens/768-0.jpg) | [Ver](screens/768-0.5.jpg) | [Ver](screens/768-0.86.jpg) | [Ver](screens/768-folio-work.jpg) | [Ver](screens/768-trajectory.jpg) | [Ver](screens/768-connection.jpg) | [Ver](screens/768-professional.jpg) |
| 390 | [Ver](screens/390-0.jpg) | [Ver](screens/390-0.5.jpg) | [Ver](screens/390-0.86.jpg) | [Ver](screens/390-folio-work.jpg) | [Ver](screens/390-trajectory.jpg) | [Ver](screens/390-connection.jpg) | [Ver](screens/390-professional.jpg) |

[Galería completa](screens/) con los dos cruces, el catálogo y la experiencia laboral. Los fotogramas de los cruces son muestras fijas, insuficientes para certificar la cadencia.

## Reproducción local

Usar Node 24, Chrome y playwright-core resoluble desde NODE_PATH. Con SITE_URL canónico, ejecutar npm run build y node tests/seo.cjs. Servir dist en 127.0.0.1:4173 con npm run preview. Ejecutar con Node los scripts regression.cjs, motion.cjs, scenes.cjs, accessibility.cjs y candidate.cjs de tests. El último exige la leyenda de la escultura provisional y bloquea GLB.

Para revisión autorizada local, definir SITE_URL con el origen de loopback en 5187. Ejecutar node tools/fragmented/journey.mjs --candidate --build, node tools/fragmented/verify.mjs --candidate y servir con node tools/fragmented/journey.mjs --candidate. Usar BASE_URL con ese origen para tests/journey.cjs y tests/startup.cjs. Repetir con --headed y medir el control con --control en journey. Usar --soak en startup con nvidia-smi disponible. Ejecutar tests/continuity.cjs en el mismo candidato. La grabación mediante tools/fragmented/record.cjs requiere FFMPEG local y se guarda fuera del repositorio.

## Comprobaciones finales

- Build público con TypeScript y Vite sin advertencias. Entrada de 339,35 kB de JS y 35,88 kB de CSS, 108,35 y 9,37 kB gzip. Núcleo Three.js de 187,89 kB y runtime de 325,06 kB diferidos. SEO validado en las 20 salidas. npm audit devolvió cero vulnerabilidades conocidas en las dependencias auditadas.
- Regresión aprobada en ES y EN a 1440, 390 y 320 px, 13 fichas directas con sus destinos, navegación rápida, almacenamiento bloqueado y movimiento reducido. Cinco ciclos de movimiento con 39 escuchas globales en cada lectura.
- Nueve combinaciones de escena pública y tamaño aprobadas. Professional, movimiento reducido y ausencia de WebGL verificados. En el recorrido privado pasaron 1440 × 900, 768 × 1024, 390 × 844, 320 × 600 y 568 × 320, con retorno, pérdida de contexto y reintento. Se verificó la correspondencia de poses y triángulos orientados de ambas variantes tras cuantización.
- Zoom de Chrome al 200 %, 28 combinaciones y 756 instancias de enlaces. Contraste mínimo muestreado en fondos opacos de 4,88 en Experience y 4,61 en Professional. Árbol accesible, foco y CSP local aprobados. Quedan fuera de esta validación la escucha con Narrador, las cabeceras servidas por Vercel y los dispositivos físicos.
- Se conservaron las 33 capturas de la compilación pública. Las capturas se realizaron con red restringida al servidor local. La grabación de la versión personal se mantiene únicamente en el entorno privado.

## Revisión automática de la PR

El build de GitHub de f5d71f6 pasó. SonarCloud detectó 16 incidencias de fiabilidad y seguridad en las herramientas locales y las pruebas acumuladas de la rama. La corrección limita la salida del empaquetador de estudios a su directorio externo fijo, usa la ubicación de sistema de nvidia-smi en Windows, elimina la redefinición global del temporal en regresión y maneja errores asíncronos, ordenación y captura sin cuadros. Se probó el rechazo de un destino dentro del proyecto y se repitió la verificación geométrica. El estado vigente de CI debe revisarse en la PR.
