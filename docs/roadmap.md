# Plan de evolución

Cada fase requiere aprobación expresa antes de comenzar. Consultar [protocolo](agent-protocol.md) y [progreso](progress.md).

| Fase | Trabajo | Criterio de salida |
| --- | --- | --- |
| 01 | Recuperación, auditoría, compilación y documentación | Rama independiente publicada, diff limitado a documentos y main intacta. |
| 02 | Capturar referencia visual y funcional en escritorio y móvil. Acordar fotografía, tipos y guion. | Comparativas EN/ES, recursos autorizados y medidas iniciales de rendimiento y accesibilidad. |
| 03 | Prototipo editorial de inicio y proyectos sobre los componentes actuales. | CV, filtros, enlaces directos y teclado funcionan sin animación. |
| 04 | Probar una transición con CSS. Evaluar GSAP si hace falta sincronizar varias pistas. | Cancelación al navegar, foco correcto, movimiento reducido y ausencia de listeners duplicados. |
| 05 | Probar una escena Three.js aislada. Evaluar React Three Fiber por ciclo de vida y Drei solo para utilidades justificadas. | Comparación con imagen estática en móvil y escritorio. Descartar 3D si empeora la interacción sin beneficio narrativo. |
| 06 | Extender el lenguaje aprobado al resto de secciones. | Paridad con el inventario y ausencia de contenido inventado. |
| 07 | Revisar una vista previa, documentar regresiones y preparar entrega. | Pruebas completas y revisión del propietario antes de cualquier fusión o publicación en producción. |

## Matriz mínima para cambios de interfaz

- Recorrer inicio y seis secciones en /?lang=es y /?lang=en. Recargar, cambiar idioma, verificar persistencia y abrir los dos PDF.
- Comprobar cinco filtros de proyectos, las 13 rutas directas, un ID inválido, cierre con Escape, atrás y adelante, posición de lectura y foco.
- Abrir credenciales, probar /cursos, investigación vacía, contacto, enlaces externos y una ruta desconocida.
- Usar teclado, lector de pantalla, zoom al 200 %, puntero táctil, movimiento reducido y WebGL deshabilitado. Revisar 375, 768 y 1440 px y ambos lados de los cortes CSS.
- Ejecutar npm run build con SITE_URL. Comparar títulos, canonical, imágenes sociales y sitemap con las rutas. Verificar respuesta HTML directa en Vercel y medir LCP, CLS, INP y coste por cuadro en dispositivos representativos.
