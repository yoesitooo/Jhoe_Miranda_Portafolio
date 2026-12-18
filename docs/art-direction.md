# SYSTEMS / IN MOTION

## Fase 06 · Continuidad

El nombre aparece sobre la retícula mientras los fragmentos quedan suspendidos. El movimiento del lector ensambla la escultura y desplaza la luz hacia el relieve facial. Al separarse los extremos, la abertura central descubre la perspectiva de la nave. Las vigas y las sombras acompañan la trayectoria de cámara. El punto de fuga se disuelve en un nodo del grafo y la cámara retrocede para mostrar sus conexiones.

La cola de webhooks de Relevo y las pruebas de SpecForge vinculan los dos planos con proyectos reales. La salida de Intelligence devuelve el movimiento al documento. La presentación personal da paso a la selección de trabajos, las tecnologías, la trayectoria profesional y el enlace de contacto. La variante pública conserva la escultura abstracta identificada como provisional.

## Fase 05 · Máscara aprobada

La revisión privada de Identity parte de Máscara 01, limitada a la superficie facial de la frente al mentón. Se excluyen cabello, orejas, cuello y cráneo posterior. El relieve central conserva continuidad y las juntas se concentran en la periferia. La luz lateral recorre la piedra durante el ensamblaje. Tras la presentación frontal, los fragmentos giran en profundidad y dejan libre un eje de paso. La autorización cubre la revisión local. El sitio público mantiene su estudio provisional.

## Fase 05 · Fragmented Identity · Revisión privada

La nueva dirección de Identity trata el retrato como piedra tallada. La luz lateral debe revelar el relieve de los párpados, la boca y la línea del cabello incluso sin color humano. Las juntas atraviesan el volumen. Concentrar las fracturas en la periferia para conservar la lectura frontal.

Comparar Monolito (masas grandes), Falla (ritmo irregular) y Erosión (desgaste más acusado) en frontal, perfil y tres cuartos. Revisar la silueta en suspensión, la continuidad de los rasgos al ensamblar y el espacio entre piezas al abrir el umbral. El propietario elegirá la variante. Publicar una representación personal exige autorización adicional.

El estudio abstracto siguiente sigue en el sitio público mientras dura la revisión.

## Fase 05 · Estudios espaciales

[Galería, vídeo y pruebas](phase-05/README.md)

![Identity en Experience](phase-05/identity-1440.jpg)

**Identity.** Una superficie continua se pliega alrededor de una abertura descentrada. El brillo rasante, las estrías y el borde frío permiten distinguir sus caras durante el movimiento de cámara. Los botones cambian la lectura de la forma entre grafito, malla, nube de puntos y fragmentos. La forma abstracta está rotulada como provisional. El prototipo público no utiliza la reconstrucción personal.

**Infrastructure.** El [estudio de Blender](phase-02/blender/infrastructure.py) se reconstruyó con geometría instanciada en Three.js. La separación de 4,2 m entre ejes establece el ritmo del recorrido. Las tuberías cruzan las vigas y los números de servicio identifican los vanos. La luz lateral se calcula proyectando cada punto hacia las aberturas. Se ensanchan las penumbras con la distancia y se atenúa el contraste en profundidad.

**Intelligence.** Cuatro arcos cúbicos siguen las etiquetas de los proyectos en el orden LexCo, Python, SpecForge, LLM y LexAI. Las curvas comparten tangentes en las uniones. El campo se estrecha en cada nodo y se despliega en 128 filamentos entre nodos. Sobre los filamentos viajan 36 000 partículas. Las diferencias de densidad y foco dependen de la distancia a cámara. En vertical el conjunto gira para aprovechar el alto de la pantalla.

Solo Identity se integra en el inicio. Infrastructure e Intelligence tienen controles de cámara para revisión local y quedan separadas del recorrido profesional. La narrativa entre capítulos sigue reservada para fase 06.

## Fase 04 · Movimiento en Experience

[Ver el recorrido grabado](phase-04/experience.mp4) · [Abrir la guía y mediciones](phase-04/README.md)

![Retícula de inicio y máscara sobre el nombre](phase-04/identity.jpg)

La primera visita comienza con una retícula de doce columnas. El indicador localizado describe el inicio de la secuencia sin porcentajes ficticios. Una máscara salvia recorre una copia decorativa del nombre. El encabezado real, los enlaces y el CV permanecen disponibles. La capa desaparece a los 1,10 s. La clave local `portfolio.identity.seen` evita repetirla. Con almacenamiento bloqueado el recuerdo dura hasta la recarga.

La figura cambia de escala hasta 1,09 y se desplaza un 3 % al salir del encuadre. Los títulos avanzan 22 px con el desplazamiento nativo. En [Selected Work](phase-04/work-1440.jpg), LexAI ocupa la columna principal y SpecForge y Relevo forman el contrapunto. En [móvil](phase-04/work-390.jpg) el orden se conserva en una columna. Cada portada se descubre desde el borde inferior sin mover la descripción. Escape vuelve al enlace de origen cuando el visitante abrió el caso desde la selección.

Professional conserva el índice editorial, las tres portadas y el catálogo. Usa transiciones CSS breves y una lista estática de tecnologías. En movimiento reducido se omiten la secuencia, el parallax y las transiciones. Las rutas y los datos son compartidos.

### Contrato espacial

El [controlador](../src/motion/useMotion.ts) vincula una capa a un contenedor y una etapa de React. Un futuro renderizador debe implementar `SpatialLayer`, recibir la pausa por pestaña oculta o diálogo y liberar recursos con `dispose()`. La [secuencia](../src/motion/sequence.ts) mide el avance de cada capítulo con ScrollTrigger, sin controlar la rueda ni fijar el contenido. La escena futura podrá leer progreso normalizado de esos hitos. Mantener la figura SVG y los controles HTML como alternativa si falla la carga del módulo. En esta fase no se carga WebGL.

## Fase 03 · Prototipo implementado

**Experience abre la primera visita en escritorio y móvil.** La decisión del propietario en el [Issue #2](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/issues/2) sustituye la preferencia de la fase 02, incluido su storyboard. Professional está disponible desde la cabecera, junto al idioma, descarga del CV e índice. La elección se guarda en `portfolio.mode`. Con almacenamiento bloqueado se mantiene en memoria durante la navegación y se vuelve a Experience al recargar.

[Galería de las doce capturas y guía de revisión](phase-03/README.md)

![Experience en español](phase-03/experience-1440-es.png)

La portada oscura usa una abertura de 104 láminas SVG, con el radio interior y exterior modulados de forma independiente. El nombre y el oficio quedan en texto HTML. En móvil los proyectos y el CV preceden a la figura. La composición clara usa planos axonométricos y cabecera serif. Ambas geometrías originales son temporales mientras se selecciona el retrato autorizado.

![Professional en español](phase-03/professional-1440-es.png)

El catálogo comparte datos y diálogos con las dos portadas. Cada fila mantiene su número original incluso al filtrar. El título abre una URL de proyecto y la flecha exterior lleva al sitio o repositorio. Las capturas proceden de public/uploads. El índice nativo sustituye la barra inferior y los efectos de borde y cursor se retiran de la interfaz activa. Se conservan los enlaces directos sin introducción ni dependencia de WebGL.

## Fase 02 · Revisión visual histórica

[Encargo #1](https://github.com/yoesitooo/Jhoe_Miranda_Portafolio/issues/1) · [Storyboard de seis capítulos, rutas y teclado](phase-02/storyboard.md) · [Registro](progress.md)

**Recomendación para revisión.** Abrir en Professional con el índice de B. Permitir elegir Experience con el encuadre de A. Una misma retícula enlaza el retrato con los pórticos de Infrastructure, las relaciones entre tecnologías de Intelligence y el índice de Selected Work. En Trajectory, ese margen ordena las fechas. En Connection deja espacio para leer y contactar.

### Referencia actual

Capturas propias del inicio en la compilación de c3bf956. Solo se incluye la página pública. La fotografía actual procede del avatar enlazado en [data.ts](../src/content/data.ts). Las maquetas reservan su lugar mediante geometría hasta autorizar la fotografía definitiva.

| Escritorio · 1440 × 900 | Móvil · 390 × 844 |
| --- | --- |
| ![Inicio español](phase-02/current/1440-es.png) | [Inicio español](phase-02/current/390-es.png) |
| ![English home](phase-02/current/1440-en.png) | [English home](phase-02/current/390-en.png) |

El inicio actual concentra cuatro acciones junto al perfil. Las secciones dependen de la barra superior en escritorio y de una franja desplazable en móvil. Mantener proyectos y CV antes de la imagen en pantallas estrechas y ofrecer el índice completo en flujo para que el último destino sea fácil de encontrar.

### A · Experience

![Nombre en dos líneas y estudio radial de retrato](phase-02/hero-a.svg)

La diagonal de las líneas dirige la vista al centro del futuro retrato. Retícula de 12 columnas, siete para el nombre y cinco para el marco. En móvil, separar nombre y apellido en dos renglones y colocar el índice debajo de las acciones. El riesgo es relegar los enlaces profesionales. Mantener acceso al CV en la cabecera y al catálogo junto al oficio.

### B · Professional

![Cabecera editorial clara con índice de seis rutas](phase-02/hero-b.svg)

Una cabecera serif ocupa el ancho de la página. Debajo, retrato, perfil e índice permiten comparar destinos sin comenzar un recorrido. En móvil, pasar el nombre a dos líneas y apilar oficio, acciones, índice y retrato. Probar primero el texto más largo en español al 200 % de zoom. Los SVG son composiciones originales estáticas en inglés, sin controles activos.

### Un solo sistema de navegación

Usar radios nativos localizados en Layout y recordar la selección en `portfolio.mode`, independiente de `lang`. Usar Professional en la primera visita. Experience solo amplía el inicio. Los enlaces directos tienen prioridad incluso con Experience guardado. Mantener Router, LangProvider, datos, diálogos y filtros compartidos. No interceptar el scroll. El [mapa](phase-02/storyboard.md) detalla los estados de foco y la recuperación sin almacenamiento.

### Color y tipos

| Función | Pareja |
| --- | --- |
| Fondo oscuro y superficie | #101010 y #262626 |
| Papel y texto claro | #F2F1EC y #D9D8D2 |
| Foco y selección sobre carbón | #B8C1A3 con indicador de forma |
| Guías sin significado textual | #777873 |

Probar [Inter](https://raw.githubusercontent.com/google/fonts/main/ofl/inter/OFL.txt) 700 para A y 400–500 a 16–18 px para lectura. Reservar [JetBrains Mono](https://raw.githubusercontent.com/google/fonts/main/ofl/jetbrainsmono/OFL.txt) 400 a 13–14 px para fechas e índices. Ambas familias ya se solicitan en index.html y tienen licencia SIL OFL 1.1. Si se alojan localmente, conservar avisos y licencias. Para B usar Georgia o Times New Roman instaladas en el sistema, con serif genérica de reserva, sin redistribuir archivos propietarios. Los SVG usan fuentes de sistema para facilitar la revisión.

### Infrastructure · prueba de luz

![Estudio de pórticos, hormigón y luz lateral](phase-02/blender/infrastructure.jpg)

[Generador original en Blender](phase-02/blender/infrastructure.py). Desde su carpeta, ejecutar `blender -b --factory-startup --python-exit-code 1 -P infrastructure.py`. La sucesión de vanos y sombras permite leer profundidad sin animar la cámara. La numeración se pierde en la sombra derecha, por lo que los enlaces de Relevo y Horum Booking deben quedar en el DOM fuera de la imagen. Usar este fotograma como primera opción estática. No requiere modelos ni texturas de terceros.

### Presupuesto propuesto para validar después

| Medida | Límite y condición |
| --- | --- |
| Entrada Professional | JS ≤ 125 kB gzip, CSS ≤ 10 kB gzip, fuentes ≤ 100 kB, retrato ≤ 180 kB. Cero JS 3D. |
| Experience | Carga diferida tras selección. JS adicional ≤ 300 kB gzip, escena inicial ≤ 1 MB de recursos, póster ≤ 150 kB. |
| Respuesta | LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 en percentil 75 cuando haya datos de campo. |
| Escena | Objetivos de 16,7 ms por cuadro en escritorio y 33,3 ms en móvil. Reducir resolución antes de pasar al póster si el coste persiste. |

Medir por separado las transferencias con caché fría y el tiempo de cuadro durante el recorrido. Sin WebGL, ante pérdida de contexto o con movimiento reducido, conservar índice, texto, imágenes y enlaces HTML sin inicializar la escena. Pausar al abrir diálogos u ocultar la pestaña. Estas cifras son criterios de aceptación futuros.

## Principios iniciales de fase 01

| Capítulo | Composición | Movimiento con función |
| --- | --- | --- |
| Inicio | Retrato real autorizado, nombre y oficio en una retícula con margen amplio. CV y proyectos visibles. | Una alineación de ejes introduce el índice. El texto está disponible desde el primer cuadro. |
| Proyectos | Índice numerado, tipografía editorial y capturas reales. Filtros siempre operables. | El encuadre pasa de la portada seleccionada al detalle y devuelve el foco al cerrar. |
| Experiencia, educación y certificados | Fechas en columna, hitos y documentos legibles. | Una misma guía vertical relaciona los periodos sin imponer el ritmo de lectura. |
| Investigación y contacto | Perfiles, estados vacíos honestos y enlaces de alto contraste. | La composición queda quieta para leer, copiar o descargar. |

Explorar luz lateral y geometría procedural inspirada en planos arquitectónicos. Probar una superficie mate con rugosidad realista y un acento de marca controlado. Evitar neón dominante, vidrio, rejillas de tarjetas intercambiables y efectos sin relación con las acciones. No inventar retratos, proyectos ni métricas.

En móvil, conservar el orden de lectura, navegación inferior y controles táctiles. Con movimiento reducido o sin WebGL, mostrar la composición estática completa. Revisar en ambos idiomas los saltos de línea, el contraste y el foco.
