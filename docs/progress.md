# Registro de progreso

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
