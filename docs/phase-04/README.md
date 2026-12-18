# Fase 04 · Revisión del movimiento

[Grabación MP4, 6,71 s, 1,48 MB](experience.mp4) · [Apertura](identity.jpg) · [Selección en escritorio](work-1440.jpg) · [Selección móvil](work-390.jpg)

La grabación procede de Chrome sobre la compilación local. El recorrido automatizado desplaza la página y abre LexAI. El vídeo se codificó a 1152 × 720 y 24 fps, por separado de las mediciones.

## Revisar

Abrir [inicio ES](http://127.0.0.1:5173/?lang=es) en un perfil privado nuevo con movimiento permitido. Tras la apertura, bajar hasta los tres casos, abrir uno con Enter y volver con Escape. Recargar para comprobar que la secuencia de entrada se omite. Cambiar a Profesional y volver a cargar. [Instrucciones para revisión privada por SSH](../phase-03/README.md#revisión-desde-otro-equipo).

## Medición local

Chrome 158.0.8127.108 sin interfaz, Windows, viewport de escritorio 1440 × 900 o móvil 390 × 844 a DPR 1. Sin limitación de CPU ni red. Una pasada por modo y ancho, contexto nuevo, español y caché fría. Las solicitudes incluyen recursos externos e imágenes diferidas solicitadas hasta 1,6 s después de encontrar el título. La base incluye la solicitud local fallida del script de Vercel. Los recursos solicitados varían con el viewport.

Tras la espera, [performance.cjs](../../tests/performance.cjs) recorre dos alturas de ventana y vuelve en tres segundos. Intervalos de requestAnimationFrame, p95 por cuadro y frecuencia media calculada. Es una medición de la cadencia del navegador durante scroll, sin medir la presentación física de la pantalla ni el arranque.

| Versión | Ancho | Modo | Solicitudes | Cuadros | Media ms | p95 ms | fps |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| f642d85 | 1440 | Professional | 8 | 162 | 18,62 | 18,10 | 53,7 |
| f642d85 | 1440 | Experience | 8 | 170 | 17,74 | 18,10 | 56,4 |
| f642d85 | 390 | Professional | 8 | 170 | 17,74 | 18,10 | 56,4 |
| f642d85 | 390 | Experience | 8 | 169 | 17,83 | 18,10 | 56,1 |
| 04 | 1440 | Professional | 10 | 165 | 18,20 | 18,10 | 54,9 |
| 04 | 1440 | Experience | 11 | 170 | 17,69 | 18,10 | 56,5 |
| 04 | 390 | Professional | 8 | 170 | 17,68 | 18,10 | 56,6 |
| 04 | 390 | Experience | 10 | 170 | 17,72 | 18,10 | 56,4 |

El escritorio quedó por debajo de 60 fps también en la base. El móvil emulado superó 30 fps. Una sola pasada no permite atribuir diferencias pequeñas a la animación. Quedan pendientes pruebas en dispositivos reales.

### Descarga y ciclo de vida

- Vite 8.4.0 informa 106,50 kB gzip de JS común, 6,51 kB de CSS y 45,09 kB del módulo de movimiento, dentro de 125/10/300 kB. El script también recomprime los archivos con zlib y puede dar tamaños ligeramente distintos. No son bytes de transferencia HTTP de Vercel.
- Professional guardado no solicitó el módulo en ninguno de los dos tamaños. Tampoco se solicitó al entrar con movimiento reducido. Si se cambia desde Experience, GSAP ya está en memoria. El registro compartido permanece, mientras el contexto de cada vista revierte las animaciones.
- [motion.cjs](../../tests/motion.cjs) repitió cinco veces el cambio de modo, entrada al catálogo, filtro y retorno. Observó 7 disparadores en inicio, 13 con todos los proyectos y 2 en backend. Los eventos de window y document mantuvieron los mismos tipos y total de 36 al volver a inicio. No es un perfil de memoria del proceso.
- [regression.cjs](../../tests/regression.cjs) comprobó ambos idiomas a 1440, 390 y 320 px, preferencia, teclado, menú, filtros, diálogos, foco, CV, enlaces directos a los 13 proyectos, redirecciones locales, navegación rápida, almacenamiento bloqueado y movimiento reducido. Los once grupos pasaron sin excepciones de página ni errores de consola locales. Se excluyen errores de recursos externos. El área de 720 × 450 DPR 2 aproxima un zoom del 200 %. No se probó zoom nativo ni lector de pantalla.

### Reproducción desde la raíz en PowerShell

Con Node 24, Chrome y las dependencias del proyecto instaladas. Para iniciar el servidor de desarrollo usar `npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort`. Para las mediciones usar la compilación en otro puerto.

```powershell
$env:SITE_URL = 'https://jhoe-miranda-devv.vercel.app'
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

En otra terminal, instalar la herramienta de pruebas aislada si hace falta. CHROME_PATH permite especificar otro ejecutable. Para repetir la comparación anterior, usar BASELINE=1 solo contra una compilación de f642d85.

```powershell
npm.cmd install --prefix node_modules/.phaseqa --no-save --ignore-scripts playwright-core@1.66.0
$env:NODE_PATH = "$PWD\node_modules\.phaseqa\node_modules"
node tests/regression.cjs
node tests/motion.cjs
node tests/performance.cjs
```

Para regenerar las evidencias, [capture.cjs](../../tests/capture.cjs) necesita FFmpeg con libx264 disponible en PATH o mediante la variable FFMPEG. Ejecutar `node tests/capture.cjs` reemplaza las cuatro evidencias locales.

### Dependencias

[GSAP y ScrollTrigger](https://gsap.com/docs/v3/Installation/) proceden del paquete gsap 3.15.1. Su [licencia estándar](https://gsap.com/community/standard-license/) permite el uso en este portafolio. No se ofrece una herramienta de creación visual de animaciones. Las utilidades de prueba y codificación quedan fuera de las dependencias de la aplicación.
