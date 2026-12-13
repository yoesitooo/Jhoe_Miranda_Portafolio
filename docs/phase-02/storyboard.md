# SYSTEMS / IN MOTION · Guion y navegación

Propuesta de la [fase 02](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/issues/1). Los seis planos son hitos opcionales del inicio. Una línea vertical une el margen del retrato, el canto de una estructura, la primera arista de un grafo, el índice de proyectos y las fechas. En el último plano se detiene junto al contacto. La persona decide cuándo avanzar, volver o salir.

## Storyboard

Los tiempos son objetivos para las transiciones decorativas. El contenido y los enlaces se pueden usar desde el primer cuadro. Cada composición funciona también al llegar desde el final del recorrido.

### 01 · Identity

- **Encuadre.** Nombre monumental a la izquierda, oficio y disponibilidad debajo. A la derecha, un rectángulo geométrico mate reserva el lugar del retrato real pendiente de autorización. Proyectos y CV comparten la primera línea de acciones.
- **Paso a Infrastructure.** El borde derecho del rectángulo se prolonga hasta el fondo del cuadro en 320 ms. El texto permanece quieto.
- **Estático y móvil.** En una columna, mostrar primero nombre, oficio, proyectos y CV. El marco puede ir después, sin ocultar controles ni obligar a atravesar una portada.

### 02 · Infrastructure

- **Encuadre.** Serie de pórticos industriales con luz lateral rasante. Dos cortes en la repetición marcan los casos de backend [Relevo](../../src/content/data.ts) y Horum Booking. Sus nombres son enlaces en el DOM. La arquitectura es una metáfora, sin atribuir topologías ni proveedores a esos proyectos.
- **Paso a Intelligence.** La cámara se desplaza lateralmente un vano en 420 ms. Los cantos se alinean con los ejes donde aparecerán los nodos. Sin giro de horizonte.
- **Estático y móvil.** Un fotograma recortado a un solo vano, con ambos enlaces debajo. Si la imagen falla, el encabezado y los enlaces conservan el orden.

### 03 · Intelligence

- **Encuadre.** Grafo bipartito construido con las etiquetas de tres proyectos. SpecForge y LexCo comparten Python. SpecForge y LexAI comparten LLM. Dos columnas de nombres y cuatro trazos expresan las relaciones sin inferir dependencias entre productos.
- **Paso a Selected Work.** Al enfocar un título, destacar sus conexiones mediante grosor y subrayado. En 240 ms las líneas se pliegan hacia el margen numerado del índice. El toque abre directamente el caso.
- **Estático y móvil.** Lista de tres enlaces con sus etiquetas en texto. Las líneas decorativas quedan fuera del árbol accesible. No depender del color o del puntero para leer relaciones.

### 04 · Selected Work

- **Encuadre.** Índice numerado según el orden de los 13 proyectos originales. Junto al índice aparece una captura real de public/uploads cuando existe. El nombre enlaza al ID público. El diálogo actual presenta rol, resumen, resultados y enlaces disponibles. El acceso al catálogo completo conserva los cinco filtros.
- **Paso a Trajectory.** Al continuar por el inicio, los números del índice se alinean con la columna de fechas en 220 ms. Al abrir un caso, interrumpir la transición y dar prioridad al diálogo.
- **Estático y móvil.** Índice de texto y miniatura en flujo. Nunca descargar las 13 portadas a resolución completa para mostrar una selección.

### 05 · Trajectory

- **Encuadre.** Fechas al margen, experiencias e instituciones en el cuerpo. Cuatro entradas independientes conducen a experiencia, educación, certificados e investigación. Mantener visible el estado vacío de investigación y omitir enlaces sin URL.
- **Paso a Connection.** La guía de fechas termina a la altura de la línea de contacto en 180 ms. Sin desplazar el texto durante la lectura.
- **Estático y móvil.** Fecha antes del título en cada registro. Los documentos mantienen sus controles de verificación y lectura.

### 06 · Connection

- **Encuadre.** Espacio negativo amplio, correo y acceso al contacto completo. Repetir el enlace al CV del idioma activo. Los canales proceden del perfil actual.
- **Cierre.** La guía se detiene. No hay reinicio automático. Volver al inicio es una acción explícita que devuelve el foco al título.
- **Estático y móvil.** Mismo cierre en una columna, con enlaces de texto que admiten salto de línea y espacio libre sobre BottomNav.

## Mapa de destinos compartidos

| Capítulo | Ruta pública o destino de la acción | Resultado directo en ambos modos |
| --- | --- | --- |
| 01 | `/` | Inicio, perfil, idioma, CV y accesos a las seis secciones |
| 02 | `/proyectos/relevo`, `/proyectos/horum-booking` | Detalle del caso seleccionado |
| 03 | `/proyectos/specforge`, `/proyectos/lexco`, `/proyectos/lexai` | Detalle del proyecto seleccionado |
| 04 | `/proyectos`, `/proyectos/:projectId` | Catálogo filtrable y diálogo por ID. Un ID desconocido vuelve al catálogo |
| 05 | `/experiencia`, `/educacion`, `/certificados`, `/investigacion` | Páginas existentes independientes. `/cursos` redirige a `/educacion` |
| 06 | `/contacto` | Canales y CV localizado |
| Transversal | `/cv`, `/cv/en`, `/cv/es` | Vercel entrega PDF inglés en los dos primeros y español en el tercero |
| Transversal | `?lang=en`, `?lang=es` en rutas de la aplicación | LangProvider inicializa el idioma sin cambiar el segmento de ruta |
| Fuera del mapa | Ruta desconocida | NotFoundPage con retorno al inicio |

Los capítulos 02 y 03 agrupan proyectos por afinidad. Sus nombres no añaden rutas. Los 13 ID están en el [inventario](../architecture.md). Fuentes del mapa y del contenido: [Router](../../src/main.tsx), [redirecciones](../../vercel.json), [datos](../../src/content/data.ts) y [proveedor de idioma](../../src/i18n/LangProvider.tsx).

## Contrato de interacción propuesto

1. **Professional por defecto.** En la primera visita se puede abrir directamente cualquier sección o el CV. No cargar módulos 3D en este modo. **Experience** añade la secuencia en Home cuando se elige. Las demás rutas mantienen su destino incluso si se recuerda Experience.
2. **Selector.** En Layout, un fieldset con leyenda localizada «Modo de navegación» y dos radios nativos con el mismo nombre. Tab entra al grupo, flechas cambian opción y Espacio selecciona. Conservar el foco visible en el control. Persistir únicamente `professional` o `experience` en `portfolio.mode`. Si la lectura falla o el valor es inválido, iniciar en Professional. Si la escritura falla, mantener la elección en memoria.
3. **Una sola aplicación.** Usar el mismo Router, LangProvider, contenido y componentes. Cambiar de modo conserva URL, búsqueda, idioma, filtro y posición de lectura mediante el encabezado equivalente. No añadir entradas al historial con cada capítulo. Mantener navegación principal, BottomNav, enlace para saltar al contenido y acceso al CV en ambos modos.
4. **Desplazamiento nativo.** Índice de capítulos operable con teclado. Solo un salto explícito mueve el foco al encabezado de destino. El desplazamiento manual nunca lo roba. Sin capturar rueda, gestos o teclas de avance. Un salto directo cancela la transición previa.
5. **Diálogos y salida.** Pausar el fondo con modalchange o pestaña oculta. Escape cierra el diálogo y devuelve el foco al disparador o al título del catálogo si se entró por enlace directo. Cancelar animaciones, liberar recursos y retirar escuchas al desmontar.
6. **Movimiento reducido.** Con `prefers-reduced-motion: reduce`, mostrar los seis planos estáticos en Experience. Omitir cámara, interpolación y desplazamiento animado. Adaptarse si cambia la preferencia durante la visita. Ante falta o pérdida de WebGL, ofrecer la misma lectura sin esperar reintentos.

## Criterios para evaluar el prototipo futuro

- Abrir `/proyectos/lexco?lang=es` con Experience recordado y WebGL deshabilitado. El diálogo en español debe aparecer sin pasar por Identity.
- En Professional, filtrar backend, abrir Relevo y cerrar con Escape. Comprobar selección, foco y posición. Repetir con atrás y adelante.
- Recorrer el inicio solo con teclado, cambiar de modo e idioma y comprobar el PDF resultante. Repetir a 375 px y con zoom del 200 %.
- Desactivar almacenamiento y activar movimiento reducido durante la visita. Confirmar que se puede llegar a contacto sin cámara, esperas ni pasos obligatorios.
