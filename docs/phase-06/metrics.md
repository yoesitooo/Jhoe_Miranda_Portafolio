# Fase 06 · Medición de desplazamiento en Chrome

**La meta de 60 fps sigue sin demostrarse.** Con la precarga ajustada desaparecieron las tareas largas durante el recorrido medido. La primera ida en escritorio registró seis pérdidas en la última pasada sin interfaz. El regreso y las inversiones rápidas terminaron sin pérdidas registradas en ambos tamaños. El control sin escena 3D tampoco alcanzó 60 presentaciones por segundo.

## Última pasada tras la revisión visual

Compilación con el degradado de Infrastructure corregido, cambios de exposición en Intelligence para móvil y póster comprimido. Las mediciones anteriores de «06 precarga» y la prueba con ventana se conservan debajo para distinguir las iteraciones. Los intervalos del compositor se expresan en milisegundos.

| Ancho | Tramo | rAF/s | Comp./s | p50 | p95 | p99 | Pérd. | Largas | JS MB |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1440 | Ida | 55.16 | 54.83 | 18 | 18.02 | 18.05 | 6 | 0 | 17.03 |
| 1440 | Regreso | 56.10 | 56.09 | 18 | 18.02 | 18.05 | 0 | 0 | 17.23 |
| 1440 | Rápido | 55.77 | 55.76 | 18 | 18.02 | 18.03 | 0 | 0 | 14.95 |
| 390 | Ida | 55.92 | 55.92 | 18 | 18.01 | 18.03 | 0 | 0 | 16.51 |
| 390 | Regreso | 56.85 | 56.85 | 17.79 | 18.02 | 18.05 | 0 | 0 | 17.14 |
| 390 | Rápido | 56.59 | 56.58 | 17.99 | 18.02 | 18.53 | 0 | 0 | 14.93 |

Antes de iniciar el desplazamiento se detectaron tareas de 91, 146 y 62 ms en escritorio y una de 139 ms en móvil emulado. El muestreo de CPU durante las dos transiciones dio p95 de 0,5 y 0,3 ms en escritorio y 0,4 ms en ambas en móvil. Se contaron dos llamadas por plano y cinco en las dos mezclas, con seis geometrías y siete texturas. La ausencia de tareas largas durante el recorrido no descarta bloqueos si se empieza a desplazar durante la carga inicial.

## Comparación de compilaciones privadas

| Tamaño | Versión | Tramo | rAF/s | Comp./s | p50 | p95 | p99 | Pérd. | Largas | JS MB |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1440 | 05 | Ida | 54.49 | 53.66 | 18 | 18.03 | 53.28 | 10 | 0 | 16.92 |
| 1440 | 05 | Regreso | 56.43 | 56.43 | 18 | 18.03 | 18.05 | 0 | 0 | 16.6 |
| 1440 | 05 | Rápido | 56 | 56 | 18 | 18.02 | 18.03 | 0 | 0 | 16.52 |
| 1440 | 06 inicial | Ida | 54.29 | 54.3 | 18 | 18.03 | 18.45 | 11 | 1 | 17.25 |
| 1440 | 06 inicial | Regreso | 56.6 | 56.6 | 17.93 | 18.02 | 18.07 | 0 | 0 | 17 |
| 1440 | 06 inicial | Rápido | 56.52 | 56.51 | 17.96 | 18.02 | 18.05 | 0 | 0 | 14.91 |
| 1440 | 06 precarga | Ida | 55.54 | 55.21 | 17.53 | 18.05 | 18.51 | 7 | 0 | 17.03 |
| 1440 | 06 precarga | Regreso | 56.53 | 56.53 | 17.52 | 18.03 | 18.52 | 0 | 0 | 17.24 |
| 1440 | 06 precarga | Rápido | 56.56 | 56.56 | 17.57 | 18.05 | 18.52 | 0 | 0 | 14.94 |
| 390 | 05 | Ida | 56.5 | 56.5 | 17.99 | 18.02 | 18.03 | 0 | 0 | 16.82 |
| 390 | 05 | Regreso | 56.25 | 56.25 | 18 | 18.02 | 18.04 | 0 | 0 | 16.91 |
| 390 | 05 | Rápido | 56.43 | 56.43 | 18 | 18.02 | 18.03 | 0 | 0 | 16.46 |
| 390 | 06 inicial | Ida | 56.17 | 56.17 | 18 | 18.02 | 18.06 | 0 | 0 | 15.67 |
| 390 | 06 inicial | Regreso | 56.37 | 56.37 | 18 | 18.03 | 18.05 | 0 | 0 | 16.63 |
| 390 | 06 inicial | Rápido | 56.31 | 56.3 | 18 | 18.02 | 18.07 | 0 | 0 | 17.27 |
| 390 | 06 precarga | Ida | 56.96 | 56.97 | 17.51 | 18.04 | 18.52 | 0 | 0 | 16.24 |
| 390 | 06 precarga | Regreso | 56.59 | 56.59 | 17.95 | 18.02 | 18.03 | 0 | 0 | 17.23 |
| 390 | 06 precarga | Rápido | 56.46 | 56.46 | 17.99 | 18.02 | 18.05 | 0 | 0 | 14.97 |

## Comprobación con ventana visible y control independiente

Las filas «ventana» se ejecutaron con Chrome visible. El control se ejecutó sin interfaz y desplazó una página con un degradado sin Three.js ni GSAP. Se comprobó el adaptador a través de un contexto WebGL2 sin llamadas de dibujo.

| Tamaño | Versión | Tramo | rAF/s | Comp./s | p50 | p95 | p99 | Pérd. | Largas | JS MB |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1440 | 06 ventana inicial | Ida | 55.09 | 54.93 | 17.99 | 18.02 | 18.05 | 8 | 1 | 17.17 |
| 1440 | 06 ventana inicial | Regreso | 56.35 | 56.34 | 18 | 18.02 | 18.03 | 0 | 0 | 16.82 |
| 1440 | 06 ventana inicial | Rápido | 56.33 | 56.33 | 18 | 18.02 | 18.05 | 0 | 0 | 17.21 |
| 1440 | 06 ventana precarga | Ida | 54.98 | 54.47 | 18 | 18.02 | 18.05 | 6 | 0 | 16.73 |
| 1440 | 06 ventana precarga | Regreso | 55.75 | 55.75 | 18 | 18.02 | 18.04 | 0 | 0 | 17.19 |
| 1440 | 06 ventana precarga | Rápido | 56.1 | 56.09 | 18 | 18.04 | 18.13 | 0 | 0 | 14.96 |
| 1440 | Control | Ida | 56.59 | 56.57 | 17.89 | 18.03 | 18.18 | 0 | 0 | 2.29 |
| 1440 | Control | Regreso | 56.59 | 56.34 | 17.98 | 18.01 | 18.03 | 0 | 0 | 2.07 |
| 1440 | Control | Rápido | 56.73 | 56.45 | 17.85 | 18.02 | 18.03 | 0 | 0 | 2.2 |
| 390 | Control | Ida | 56.38 | 56.33 | 17.99 | 18.02 | 18.04 | 0 | 0 | 2.3 |
| 390 | Control | Regreso | 56.19 | 55.94 | 18 | 18.03 | 18.05 | 0 | 0 | 2.09 |
| 390 | Control | Rápido | 55.96 | 55.69 | 18 | 18.05 | 18.48 | 0 | 0 | 2.21 |

## Ajuste de precarga y coste de las transiciones

La primera versión de la fase 06 registró una tarea de 75 ms durante la ida de escritorio sin interfaz. La prueba con ventana mostró una de 57 ms a los 1,37 s del inicio del tramo, cuando Identity seguía en pantalla. Se adelantó la preparación de Intelligence y se separaron la compilación y el primer dibujo de prueba. No se observaron tareas de 50 ms o más durante el desplazamiento en las pasadas posteriores. La mejora se aprecia en las pérdidas y las tareas largas. Con ventana, la tasa de la primera ida bajó de 54,93 a 54,47 presentaciones por segundo.

El arranque aún requiere trabajo del hilo principal. Antes de iniciar el recorrido de la prueba de precarga se observaron tareas de 116, 169 y 69 ms en escritorio sin interfaz, 79 ms en móvil emulado y 86, 164 y 62 ms con ventana. Estos tiempos incluyen la apertura del sitio y la preparación del navegador. En la prueba inicial hubo tres pérdidas con actualización parcial en escritorio y dos con ventana. Todas las pérdidas de la versión final se registraron sin actualización parcial.

| Plano | Llamadas máximas | CPU p50 / p95 en ms, escritorio | CPU p50 / p95 en ms, móvil emulado |
| --- | ---: | ---: | ---: |
| Identity | 2 | 0,3 / 0,5 | 0,2 / 0,4 |
| Identity → Infrastructure | 5 | 0,4 / 0,5 | 0,3 / 0,3 |
| Infrastructure | 2 | 0,1 / 0,2 | 0,1 / 0,3 |
| Infrastructure → Intelligence | 5 | 0,2 / 0,4 | 0,2 / 0,3 |
| Intelligence | 2 | 0,1 / 0,3 | 0,1 / 0,2 |

Los tiempos miden el trabajo síncrono en CPU de la función de renderizado de la prueba de precarga sin interfaz, muestreado una vez cada doce cuadros. Se obtuvieron entre 5 y 22 muestras por plano y tamaño. El contador de Three.js se reinicia antes del dibujo visible. Los máximos excluyen los dibujos previos de calentamiento. Durante el recorrido se mantuvieron seis geometrías y siete texturas, con DPR aplicado de 1 en escritorio y 1,4 en móvil. No se midió la duración asíncrona de GPU ni se auditó la memoria tras sesiones largas.

## Método

- Chrome 158.0.8127.108 en Windows, ANGLE D3D11, NVIDIA GeForce RTX 4060, controlador 621.40. Se comprobó el nombre de la GPU en el contexto WebGL2. Compilaciones locales de producción, sin CPU ni red limitadas. Se separó la captura de vídeo del ensayo.
- Perfil vacío en español por tamaño. Escritorio de 1440 × 900 a DPR 1. Móvil emulado de 390 × 844 a DPR 2 con eventos táctiles en la misma GPU. El ensayo automatiza la posición de scroll nativa una vez por callback, con 6 s de ida, 4 s de regreso y tres idas y vueltas en 3,6 s. Se inicia 1,2 s después de detectar el primer dibujo. Una pasada por variante y tamaño, sin interfaz salvo indicación expresa. Las tareas anteriores al recorrido se indican aparte.
- La referencia 05 corresponde al visor privado de 69f6109. Su recorrido de dos alturas de ventana saca la máscara de pantalla y pausa la animación. En la fase 06 se recorre la sección completa de los tres estudios con el lienzo visible. Por tanto, la comparación describe dos experiencias con cargas distintas. El control usa un degradado sin el sitio, GSAP ni dibujos WebGL, con el mismo instrumento.
- **rAF** cuenta intervalos entre callbacks por segundo. **Comp.** cuenta por segundo las marcas de tiempo únicas del evento final de `SwapEndToPresentationCompositorFrame` del compositor de Chrome dentro de cada tramo. La agrupación evita contar dos veces una misma presentación con varios informes. Los tres percentiles son intervalos entre esas marcas en milisegundos por rango más próximo. **Pérd.** cuenta eventos `DroppedFrame` del mismo tramo, incluidos parciales. Estos datos no certifican la frecuencia física de la pantalla ni la entrega remota.
- **Largas** cuenta tareas de 50 ms o más según el momento de inicio con PerformanceObserver. **JS** es el máximo observado de `usedJSHeapSize` en MB con `--enable-precise-memory-info`. No mide VRAM. Se descartan trazas al salir y no se toman capturas.

- Windows informó 60 Hz a 1024 × 768 mediante Win32_VideoController. El área de contenido emulada y el modo de salida de Windows son medidas distintas. La cadencia de eventos del compositor no informa de la tasa de refresco efectiva del equipo remoto. Quedan pendientes una prueba con teléfono físico y la validación de presentación en pantalla local. Los percentiles p99 pueden ocultar pérdidas poco frecuentes.

## Repetición

Con las compilaciones de producción en ejecución en loopback y playwright-core en el entorno de QA, ejecutar desde la raíz. La fase 05 debe estar servida en 5185 y la 06 en 5186. Para reducir interferencias, cerrar otras pruebas de navegador y grabadores antes de comenzar.

```powershell
$env:NODE_PATH="$PWD\node_modules\.phaseqa\node_modules"
$env:BASE_URL='http://127.0.0.1:5185'
node tests/journey.cjs
$env:BASE_URL='http://127.0.0.1:5186'
node tests/journey.cjs
node tests/journey.cjs --control
$env:WIDTH='1440'
node tests/journey.cjs --headed
Remove-Item Env:WIDTH
```

El [instrumento](../../tests/journey.cjs) exige el identificador de la RTX 4060, comprueba las cinco etapas gráficas de la fase 06 y falla si faltan eventos del compositor. No convierte datos de rAF en supuestos cuadros presentados.
