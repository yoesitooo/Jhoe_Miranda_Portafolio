# Fase 07 · Accesibilidad y políticas del navegador

## Cambios en la interacción

| Problema observado | Corrección | Verificación prevista |
| --- | --- | --- |
| En certificados y educación el enlace de verificación quedaba dentro de un control con rol de botón. | El título contiene un botón nativo que abre el diálogo. El enlace independiente conserva su destino y ahora identifica la credencial. | Espacio abre el detalle. Escape restaura el foco. El enlace debe recibir un Tab independiente. |
| El cambio de ruta podía dejar el foco en la navegación. | Se lleva el foco a main en cambios de página, respetando diálogos, restauración de proyectos y entrada inicial. | Saltar al contenido, navegar desde el índice y volver desde un detalle. |
| La banda de tecnologías en movimiento repetía u omitía etiquetas según el ancho disponible. | La lista semántica completa está disponible siempre. El control de pausa muestra las 24 tecnologías y permite reanudar la animación. Professional y movimiento reducido muestran la lista fija. | Activar el botón dos veces y verificar las dos presentaciones. |
| El pie saltaba a encabezados de cuarto nivel. | Encabezados de segundo nivel con la misma presentación. | Revisar los encabezados en el árbol de accesibilidad. |

## Reproducción sobre la versión pública

Resultado local del candidato en Chrome sin interfaz, con zoom nativo al 200 % y ventana de 1440 px. El ancho interior fue de 712 px, con densidad 2 y escala visual 1. Las 28 combinaciones pasaron sin desbordamiento horizontal superior a 1 px, sin controles de los tipos revisados sin nombre y sin infracciones de CSP observadas. Se inspeccionaron 756 instancias de enlaces en el DOM, incluidas las repeticiones entre páginas. Esta cifra no mide disponibilidad de destinos externos. El mínimo de contraste sobre colores opacos fue de 4,88 a 1 en Experience y 4,61 a 1 en Professional. Pasaron las pruebas de teclado de salto, pausa, índice, proyectos, certificados y educación.

Ejecutar con Node 24.14, Chrome y playwright-core disponible en el entorno de QA, con el build público servido en 127.0.0.1:4173. El script usa un perfil desechable y no necesita el visor ni los archivos faciales.

```powershell
$env:NODE_PATH="$PWD\node_modules\.phaseqa\node_modules"
node tests/accessibility.cjs
```

La prueba configura el zoom nativo del perfil a 200 % y comprueba la relación entre el ancho exterior e interior, la densidad de píxeles y la escala del viewport visual. Recorre siete páginas en ambos idiomas y modos con movimiento reducido. En cada página comprueba el desbordamiento horizontal del documento, h1, main, controles sin nombre accesible, imágenes sin atributo alt, controles anidados y protocolos de enlaces. También verifica noopener en enlaces que abren una nueva pestaña. El recorrido inicial con movimiento activo comprueba el teclado, los diálogos y la pausa.

El cálculo de contraste compara seis colores de texto con cuatro superficies opacas por tema. Las transparencias, los fotogramas de WebGL, la legibilidad de las imágenes y el significado del texto alternativo requieren revisión visual adicional. El árbol de accesibilidad de Chrome permite comprobar nombres y roles. Narrador de Windows afecta a todo el escritorio remoto y no se pudo aislar su audio en el perfil temporal. Queda pendiente escuchar la lectura con un lector de pantalla real. Esta prueba no certifica conformidad WCAG.

## Políticas de producción

La prueba aplica las cabeceras propuestas de vercel.json a las respuestas HTML locales y detecta eventos de infracción de CSP. El servidor de vista previa por sí solo no reproduce las cabeceras de Vercel. La política mantiene los scripts y conexiones en el origen propio, permite estilos en línea de React y GSAP, tipografías de Google y avatares de GitHub. Los marcos del mismo origen permiten mostrar documentos locales. Se impiden marcos de terceros, objetos, bases de URL, detección automática de MIME y permisos de cámara, micrófono, geolocalización, pagos y USB.

Antes de publicar, comprobar las cabeceras reales del HTML, JS, fuentes y PDF en el entorno autorizado. Probar apertura y descarga del CV en ambos idiomas, y verificar que los recursos de analítica permitidos se sirven desde el propio origen. Ante un bloqueo, identificar el origen y la directiva concretos. Restaurar la configuración anterior desde el último commit aprobado si la corrección no puede validarse.
