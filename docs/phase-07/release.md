# Revisión antes de producción

El alcance actual termina en una solicitud de cambios en borrador. No se ha autorizado desplegar, fusionar ni publicar material facial. La aprobación artística de la fase 05 cubre el uso privado.

## Lista de control

- [x] Separar la distribución pública de la revisión privada por directorio, puerto y punto de entrada. La pública identifica la escultura provisional.
- [x] Revisar las 20 salidas SEO, enlaces canónicos, títulos, descripciones, Open Graph y sitemap.
- [x] Revisar los destinos públicos y excluir temporalmente los que responden 404. Conservar las URL originales en el contenido.
- [x] Comprobar navegación por teclado, zoom, contraste, estructura accesible y políticas de seguridad simuladas.
- [ ] Revisar la PR y comprobar los resultados de CI del SHA candidato. Revisar el diff de nombres y el contenido compilado, incluidos documentos, capturas y mapas de código.
- [ ] Decidir explícitamente si se publica con la escultura provisional. Cualquier autorización para publicar la máscara debe ser independiente y especificar el recurso exacto. Un archivo servido al navegador puede descargarse. No subir el directorio de revisión.
- [ ] Validar el recorrido en pantalla local y en un teléfono físico. Escuchar el flujo completo con lector de pantalla. Revisar LinkedIn manualmente y confirmar con el propietario la visibilidad de los repositorios.
- [ ] Identificar la última versión estable de Vercel, su URL inmutable, dominio y SHA antes de promover cambios. Confirmar permisos de reversión y que el dominio coincide con SITE_URL.
- [ ] Obtener autorización para el entorno de prueba y después para fusión y producción.

## Procedimiento futuro de despliegue

1. Revisar la configuración Git de Vercel antes de activar una publicación automática. Usar el proyecto existente y conservar sus variables. Confirmar que la rama de producción sea main y que la revisión use solo la compilación pública.
2. En un checkout limpio del SHA revisado, con Node 24, ejecutar `npm ci`, `npm audit`, `npm run typecheck` y `npm run build` con SITE_URL establecido en el origen canónico aprobado. Verificar `node tests/seo.cjs`. El directorio de salida es dist. No ejecutar las herramientas privadas como parte del build.
3. Con aprobación para preview, validar la URL inmutable en una sesión sin caché. Probar recarga directa de una ficha, volver, alternar modos e idiomas, filtrar, descargar ambos CV y abrir contacto. Verificar redirecciones /cv, /cv/es, /cv/en y /cursos, códigos HTTP, MIME, robots, sitemap, metadatos por ruta, CSP, consola y peticiones de terceros. Comprobar fallback y desplazamiento inverso en móvil.
4. Tras revisión y autorización expresa para producción, fusionar mediante la PR aprobada y verificar que Vercel publica el SHA esperado. Si el proyecto requiere promoción manual, promover solo el artefacto validado. Repetir las comprobaciones sobre el dominio definitivo. Registrar SHA, URL, hora y resultado en el issue.

## Reversión

Ante pantalla vacía, enlaces directos rotos, error de recursos esenciales, bloqueo de navegación o exposición de material privado, detener la promoción. Si ya se publicó, devolver el dominio al último deployment estable desde el historial de Vercel y comprobar el SHA servido. Repetir las pruebas de entrada, ruta profunda, CV y consola en una sesión nueva. Si falla la reversión del dominio, reconstruir el SHA estable en el mismo proyecto con sus variables verificadas.

Registrar la incidencia y corregir la rama mediante una PR de reversión del cambio responsable, sin reescribir historial. Una reversión de dominio no retira archivos de URLs de preview, Git ni cachés. Ante exposición, restringir esos accesos, retirar artefactos, solicitar purga y avisar al propietario inmediatamente. No incluir material sensible en el informe.

## Integraciones detectadas en la PR

Al publicar f5d71f6, dos integraciones de Vercel crearon previews automáticas. Ambos dominios principales seguían sirviendo index-DbO58e1I.js. La corrección posterior desactiva las publicaciones automáticas de feat/cinematic-portfolio mediante [git.deploymentEnabled](https://vercel.com/docs/project-configuration/git-configuration). No afecta a main ni elimina previews anteriores. Revisar ambas integraciones antes de autorizar una promoción y confirmar cuál debe atender el dominio canónico.
