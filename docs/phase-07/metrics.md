# Rendimiento del recorrido privado

Chrome 158.0.8127.108 sobre Windows, ANGLE D3D11 con RTX 4060. Se comprobó el adaptador en cada recorrido. Base b70ac13 en 5186 y candidato en 5187 con idéntica máscara local. Dos rondas por modo a 1440 × 900 DPR 1 y control de scroll con degradado sin escena. Se ejecutaron por separado, sin grabación simultánea. El control mide el margen del entorno, su carga gráfica es menor. El escritorio remoto y la frecuencia de Chrome afectan al resultado. La traza del compositor no mide la luz emitida por la pantalla ni la latencia de la conexión remota.

Las etiquetas base, rc y final distinguen la fase 06, la primera iteración de 07 y el candidato con sombras editoriales precalculadas. Headed y window son ejecuciones con ventana. Cold y headless usan Chrome sin interfaz. Mobile emula 390 × 844 a DPR 2 en la misma GPU. La columna de máximos se añadió durante el diagnóstico. s/d indica que el instrumento anterior no guardó ese dato.

## Desplazamiento

tests/journey.cjs espera 1,2 s desde el primer dibujo. Cada pasada incluye ida de 6 s, vuelta de 4 s y tres oscilaciones en 3,6 s. FPS de requestAnimationFrame y de presentaciones únicas SwapEndToPresentationCompositorFrame de CDP. Intervalos en ms p50 / p95 / p99. Pérdidas según DroppedFrame, parciales entre paréntesis. JS es el máximo observado en MB. Tareas de al menos 50 ms, medidas en ms.

| Serie | Sentido | FPS rAF | Intervalo rAF | FPS compositor | Intervalo compositor | Pérdidas | JS | Tareas | Máx. presentación |
|---|---|---:|---|---:|---|---|---:|---|---|
| base-control-1 | forward | 56.59 | 17.9/18.1/18.1 | 56.47 | 17.93/18.02/18.04 | 0 (0) | 2.29 | [] | s/d |
| base-control-1 | reverse | 56.47 | 17.9/18.1/18.1 | 56.22 | 17.99/18.02/18.02 | 0 (0) | 2.07 | [] | s/d |
| base-control-1 | rapid | 56.82 | 17.7/18.1/18.1 | 56.54 | 17.72/18.02/18.04 | 0 (0) | 2.19 | [] | s/d |
| base-control-2 | forward | 56.64 | 17.9/18.1/18.2 | 56.5 | 17.92/18.02/18.11 | 0 (0) | 2.69 | [] | s/d |
| base-control-2 | reverse | 56.89 | 17.7/18.1/18.1 | 56.64 | 17.66/18.02/18.05 | 0 (0) | 2.07 | [] | s/d |
| base-control-2 | rapid | 57.03 | 17.5/18.1/18.1 | 56.75 | 17.48/18.02/18.03 | 0 (0) | 2.2 | [] | s/d |
| base-headed-1 | forward | 55.05 | 18/18.1/18.2 | 54.71 | 17.99/18.02/18.57 | 8 (0) | 16.79 | [] | s/d |
| base-headed-1 | reverse | 56.15 | 18/18.1/18.1 | 56.16 | 18/18.04/18.08 | 0 (0) | 17.25 | [] | s/d |
| base-headed-1 | rapid | 56.35 | 18/18.1/18.1 | 56.35 | 17.99/18.02/18.04 | 0 (0) | 14.94 | [] | s/d |
| base-headed-2 | forward | 55.2 | 18/18.1/18.1 | 54.7 | 18/18.02/18.08 | 7 (0) | 17 | [] | s/d |
| base-headed-2 | reverse | 56.74 | 17.8/18.1/18.1 | 56.74 | 17.76/18.02/18.05 | 0 (0) | 17.21 | [] | s/d |
| base-headed-2 | rapid | 29.98 | 18/18.1/1002.4 | 29.27 | 18/18.02/18.03 | 119 (3) | 14.98 | [] | s/d |
| base-headless-1 | forward | 55.53 | 17.9/18.1/18.1 | 55.04 | 17.98/18.03/18.19 | 6 (0) | 15.61 | [] | s/d |
| base-headless-1 | reverse | 56.18 | 18/18.1/18.1 | 56.17 | 18/18.02/18.06 | 0 (0) | 17.21 | [] | s/d |
| base-headless-1 | rapid | 56.08 | 18/18.1/18.2 | 56.07 | 18/18.02/18.17 | 0 (0) | 14.93 | [] | s/d |
| base-headless-2 | forward | 55.44 | 17.9/18.1/18.1 | 54.94 | 17.98/18.02/18.05 | 7 (0) | 16.99 | [] | s/d |
| base-headless-2 | reverse | 56.72 | 17.7/18.1/18.1 | 56.73 | 17.74/18.02/18.09 | 0 (0) | 17.3 | [] | s/d |
| base-headless-2 | rapid | 56.98 | 17.5/18.1/18.1 | 56.97 | 17.57/18.02/18.04 | 0 (0) | 14.98 | [] | s/d |
| rc-headed-1 | forward | 55.25 | 17.9/18.1/18.1 | 54.75 | 17.98/18.03/18.06 | 7 (0) | 17.62 | [] | s/d |
| rc-headed-1 | reverse | 56.68 | 17.8/18.1/18.1 | 56.68 | 17.84/18.02/18.05 | 0 (0) | 17.12 | [] | s/d |
| rc-headed-1 | rapid | 56.45 | 17.9/18.1/18.1 | 56.44 | 17.99/18.02/18.04 | 0 (0) | 15.06 | [] | s/d |
| rc-headed-2 | forward | 55.18 | 17.9/18.1/18.1 | 54.84 | 17.84/18.02/18.2 | 9 (0) | 17.25 | [] | 180 |
| rc-headed-2 | reverse | 56.22 | 18/18.1/18.1 | 56.22 | 18/18.01/18.06 | 0 (0) | 17.07 | [] | 18.17 |
| rc-headed-2 | rapid | 55.86 | 18/18.1/18.1 | 55.86 | 18/18.01/18.03 | 0 (0) | 15.08 | [] | 18.04 |
| rc-headless-1 | forward | 55.33 | 17.9/18.1/18.1 | 54.83 | 17.91/18.02/18.16 | 8 (0) | 17.85 | [] | s/d |
| rc-headless-1 | reverse | 56.93 | 17.7/18.1/18.1 | 56.93 | 17.68/18.02/18.06 | 0 (0) | 17.08 | [] | s/d |
| rc-headless-1 | rapid | 56.6 | 17.9/18.1/18.1 | 56.6 | 17.94/18.02/18.05 | 0 (0) | 15.08 | [] | s/d |
| rc-headless-2 | forward | 55.48 | 17.9/18.1/18.1 | 54.98 | 17.91/18.02/18.05 | 7 (0) | 17.64 | [] | s/d |
| rc-headless-2 | reverse | 56.22 | 18/18.1/18.1 | 56.22 | 18/18.02/18.07 | 0 (0) | 17.14 | [] | s/d |
| rc-headless-2 | rapid | 56.04 | 18/18.1/18.1 | 56.03 | 18/18.02/18.08 | 0 (0) | 15.06 | [] | s/d |
| rc-mobile-1 | forward | 54.84 | 18/18.1/18.1 | 54.51 | 18/18.02/18.14 | 10 (0) | 16.8 | [] | 144.01 |
| rc-mobile-1 | reverse | 56.78 | 17.9/18.1/18.1 | 56.78 | 17.88/18.02/18.05 | 0 (0) | 17.21 | [] | 18.07 |
| rc-mobile-1 | rapid | 56.51 | 17.9/18.1/18.1 | 56.51 | 17.99/18.02/18.03 | 0 (0) | 15.08 | [] | 18.15 |
| final-headed-1 | forward | 56.79 | 17.8/18.1/18.1 | 56.46 | 17.76/18.02/18.16 | 0 (0) | 18.32 | [] | 36.01 |
| final-headed-1 | reverse | 56.62 | 17.9/18.1/18.1 | 56.62 | 17.99/18.02/18.03 | 0 (0) | 16.66 | [] | 18.04 |
| final-headed-1 | rapid | 56.66 | 17.9/18.1/18.1 | 56.66 | 17.95/18.02/18.04 | 0 (0) | 18.36 | [] | 18.5 |
| final-headed-2 | forward | 56.74 | 17.8/18.1/18.1 | 56.58 | 17.87/18.02/18.06 | 0 (0) | 18.09 | [] | 35.97 |
| final-headed-2 | reverse | 57.05 | 17.5/18.1/18.1 | 57.05 | 17.54/18.01/18.03 | 0 (0) | 16.56 | [] | 18.5 |
| final-headed-2 | rapid | 57.13 | 17.4/18.1/18.1 | 57.12 | 17.41/18.02/18.06 | 0 (0) | 18.08 | [] | 18.17 |
| final-headless-1 | forward | 56.87 | 17.7/18.1/18.1 | 56.7 | 17.65/18.02/18.05 | 1 (0) | 17.52 | [] | 35.11 |
| final-headless-1 | reverse | 56.65 | 17.9/18.1/18.1 | 56.64 | 17.96/18.02/18.03 | 0 (0) | 17.07 | [] | 18.05 |
| final-headless-1 | rapid | 56.79 | 17.8/18.1/18.1 | 56.78 | 17.87/18.02/18.04 | 0 (0) | 17.62 | [] | 18.31 |
| final-headless-2 | forward | 56.64 | 17.9/18.1/18.1 | 56.48 | 17.96/18.02/18.06 | 0 (0) | 17.24 | [] | 36 |
| final-headless-2 | reverse | 56.51 | 17.9/18.1/18.1 | 56.51 | 17.99/18.02/18.02 | 0 (0) | 17.11 | [] | 18.06 |
| final-headless-2 | rapid | 56.89 | 17.7/18.1/18.1 | 56.88 | 17.68/18.02/18.04 | 0 (0) | 15.33 | [] | 18.06 |
| final-mobile-1 | forward | 56.86 | 17.8/18.1/18.1 | 56.69 | 17.8/18.02/18.04 | 0 (0) | 17.44 | [] | 35.67 |
| final-mobile-1 | reverse | 56.83 | 17.9/18.1/18.1 | 56.82 | 17.86/18.02/18.04 | 0 (0) | 17.09 | [] | 18.05 |
| final-mobile-1 | rapid | 56.82 | 17.9/18.1/18.1 | 56.81 | 17.85/18.01/18.03 | 0 (0) | 18.22 | [] | 18.17 |

## Preparación y CPU

Tareas largas previas al recorrido y p95 del dibujo síncrono en ms, una muestra cada doce fotogramas. Los tiempos de CPU excluyen el trabajo asíncrono de la GPU.

| Serie | Preparación | Identity | Umbral | Infrastructure | Hilos | Intelligence |
|---|---|---|---|---|---|---|
| base-headed-1 | [ 91, 207, 62 ] | 0.4 | 0.4 | 0.1 | 0.3 | 0.3 |
| base-headed-2 | [ 96, 151, 70 ] | 0.6 | 0.5 | 0.2 | 0.3 | 0.2 |
| base-headless-1 | [ 76, 210, 61 ] | 0.4 | 0.4 | 0.3 | 0.3 | 0.3 |
| base-headless-2 | [ 87, 146, 62 ] | 0.4 | 0.4 | 0.2 | 0.2 | 0.2 |
| rc-headed-1 | [ 102, 149 ] | 0.4 | 0.5 | 0.2 | 0.5 | 0.2 |
| rc-headed-2 | [ 92, 198 ] | 0.4 | 0.5 | 0.2 | 0.3 | 0.3 |
| rc-headless-1 | [ 89, 164 ] | 0.4 | 0.4 | 0.3 | 0.3 | 0.2 |
| rc-headless-2 | [ 93, 157 ] | 0.4 | 0.4 | 0.3 | 0.3 | 0.2 |
| rc-mobile-1 | [ 90, 244 ] | 0.4 | 0.4 | 0.2 | 0.4 | 0.3 |
| final-headed-1 | [ 91, 196 ] | 0.3 | 0.6 | 0.2 | 0.2 | 0.2 |
| final-headed-2 | [ 94, 210 ] | 0.3 | 0.4 | 0.3 | 0.2 | 0.2 |
| final-headless-1 | [ 94, 154 ] | 0.5 | 0.7 | 0.3 | 0.3 | 0.2 |
| final-headless-2 | [ 90, 217 ] | 0.4 | 0.3 | 0.2 | 0.2 | 0.2 |
| final-mobile-1 | [ 89, 148 ] | 0.4 | 0.4 | 0.2 | 0.3 | 0.3 |

## Caché vacía y scroll inmediato

tests/startup.cjs abre un Chrome nuevo por prueba. Se inicia la ida y vuelta al detectar el contenedor, sin esperar a WebGL. Red limitada simulada con 150 ms, 1,6 Mbps de bajada y 0,75 Mbps de subida. Duración de 5,2 s local y 12 s en red limitada. Tiempos en ms desde navegación, salvo el peor intervalo entre callbacks y las duraciones de tareas. El primer dibujo se detecta por el contador del lienzo.

| Serie | Ancho | Red | Inicio scroll | FCP | LCP observado | CLS | Primer dibujo 3D | Peor intervalo | Tareas largas |
|---|---|---|---|---|---|---|---|---|---|
| base-cold-1 | 1440 | local | 394 | 436 | 436 | 0 | 498 | 126 | 200, 63 |
| base-cold-2 | 1440 | local | 402 | 432 | 432 | 0 | 494 | 125 | 197, 63 |
| base-cold-1 | 1440 | limitada | 1045 | 1064 | 1280 | 0 | 4708 | 126 | 63, 73 |
| base-cold-1 | 390 | local | 419 | 424 | 424 | 0 | 485 | 108 | 191, 63 |
| base-cold-2 | 390 | local | 392 | 432 | 432 | 0 | 494 | 126 | 202, 64 |
| base-cold-1 | 390 | limitada | 1039 | 1068 | 1368 | 0 | 4691 | 107 | 66, 63, 74 |
| base-window-1 | 1440 | local | 371 | 412 | 412 | 0 | 474 | 144 | 185, 64 |
| base-window-2 | 1440 | local | 396 | 432 | 432 | 0 | 514 | 144 | 203, 65 |
| rc-cold-1 | 1440 | local | 450 | 404 | 404 | 0 | 579 | 108 | 140 |
| rc-cold-2 | 1440 | local | 190 | 408 | 408 | 0 | 512 | 126 | 157 |
| rc-cold-1 | 1440 | limitada | 1068 | 1116 | 1268 | 0 | 4688 | 126 | — |
| rc-cold-1 | 390 | local | 213 | 408 | 408 | 0 | 510 | 126 | 129 |
| rc-cold-2 | 390 | local | 187 | 388 | 388 | 0 | 512 | 108 | 147 |
| rc-cold-1 | 390 | limitada | 1053 | 1096 | 1288 | 0 | 4685 | 123 | — |
| rc-window-1 | 1440 | local | 451 | 420 | 420 | 0 | 543 | 126 | 179 |
| rc-window-2 | 1440 | local | 167 | 448 | 448 | 0 | 568 | 180 | 195 |
| final-cold-1 | 1440 | local | 177 | 380 | 380 | 0 | 483 | 109 | 134 |
| final-cold-2 | 1440 | local | 182 | 408 | 408 | 0 | 512 | 126 | 159 |
| final-cold-1 | 1440 | limitada | 1076 | 1128 | 1372 | 0 | 4735 | 36 | — |
| final-cold-1 | 390 | local | 179 | 400 | 400 | 0 | 503 | 126 | 149 |
| final-cold-2 | 390 | local | 393 | 360 | 360 | 0 | 484 | 18 | 187 |
| final-cold-1 | 390 | limitada | 1064 | 1072 | 1476 | 0 | 4752 | 36 | — |
| final-window-1 | 1440 | local | 390 | 360 | 360 | 0 | 484 | 18 | 132 |
| final-window-2 | 1440 | local | 456 | 428 | 428 | 0 | 547 | 18 | 188 |

## Qué cambió en la primera ida

| Medida | Base | Primera iteración | Final |
|---|---:|---:|---:|
| FPS compositor, media de cuatro idas | 54,85 | 54,85 | 56,56 |
| Eventos de pérdida, suma de cuatro idas | 28 | 31 | 1 |
| Eventos de pérdida, solo dos idas visibles | 15 | 16 | 0 |
| Máximo observado de presentación en ida, ms | s/d | 180 en la segunda visible | 36,01 |
| LCP medio local sin interfaz, escritorio, ms | 434 | 406 | 394 |
| Primer dibujo medio local sin interfaz, escritorio, ms | 496 | 545,5 | 497,5 |

Las dos idas del control dieron 56,47 y 56,50 FPS. El candidato queda cerca de esa referencia. No se alcanzaron 60 FPS sostenidos. La segunda prueba rápida visible de la base fue atípica, con 119 pérdidas y un p99 de rAF de 1002,4 ms. Se conserva en la tabla. No se usa para atribuir una aceleración al código porque no se aisló la causa. El candidato completó las cuatro vueltas y los cuatro recorridos rápidos de escritorio sin eventos de pérdida.

La primera intervención en shaders y sombras no resolvió la pausa. En una traza ampliada, RasterDecoderImpl::DoEndRasterCHROMIUM::Flush ocupó 150 ms en el instante de aparición de la sombra de borde. Al omitir los fondos de capítulo y borde en un ensayo de diagnóstico hubo cero pérdidas. Al conservarlos y adelantar solo su composición reapareció la pausa. Se adoptaron cuatro rampas de tinta generadas con tools/shading.mjs a partir de las posiciones, transparencias y el color originales. Las dos grandes suman 16,13 kB y las dos estrechas se incluyen en CSS. La prueba final mantuvo los degradados, la geometría y la resolución. Una presentación puede tardar dos intervalos sin registrar DroppedFrame, por eso se informa el máximo por separado.

En móvil emulado la referencia publicada en [06](../phase-06/metrics.md) fue 55,92 FPS en ida y cero pérdidas. En la primera iteración hubo 10 pérdidas. Tras precalcular las sombras se midieron 56,69 FPS y cero pérdidas. Se mantuvieron seis geometrías y siete texturas, dos llamadas por plano y cinco durante las mezclas, con DPR de 1 y 1,4 en escritorio y móvil. El contador de llamadas no incluye el precalentamiento. El p95 de CPU durante las mezclas llegó a 0,7 ms en escritorio. Es una muestra pequeña por transición.

## Arranque y límites

Las ocho aperturas finales de startup mostraron los cinco estados de cámara y el póster sin desplazamientos de diseño medidos. Las seis locales registraron una tarea larga por apertura frente a dos en la base. La más larga llegó a 188 ms. En la preparación de journey, con instrumentación y tiempos de inicio distintos, se observaron hasta 217 ms. No se ha eliminado el coste síncrono de arranque. El primer scroll local puede coincidir con él y dejar un hueco de hasta 126 ms entre callbacks. Las dos aperturas visibles empezaron a desplazar más tarde y no reprodujeron ese máximo.

Con red limitada, en escritorio y móvil el LCP aumentó 92 y 108 ms respectivamente frente a la base. El 3D apareció a los 4,74 y 4,75 s. Se mantuvo la portada estática durante la espera. Los intervalos máximos del scroll se redujeron de 126 y 107 ms a 36 ms y no hubo tareas largas en esas dos aperturas. Una muestra por tamaño en red simulada no predice el rendimiento real de campo.

## Sesión prolongada

15 ciclos con recorrido completo de ida y vuelta de diez segundos, cambio a Professional y regreso a Experience, y recolección de basura explícita antes de cada muestra. En cada desmontaje el contador del renderer quedó en cero geometrías y cero texturas. En la ejecución final hubo 778 nodos y 250 escuchas en las quince lecturas. El heap JS pasó de 12,73 a 14,25 MB y el ciclo 14 dio 14,28 MB. No se puede extrapolar a una sesión de horas. Durante 173 muestras de nvidia-smi a intervalos de un segundo, la utilización fue de 0 a 9 % y la VRAM de 645 a 717 MiB para el sistema completo. No son medidas exclusivas de la página ni tiempos de GPU por cuadro.

En la primera prueba con ElementHandle de Playwright los contadores subieron de 797 a 1091 nodos y de 252 a 294 escuchas. En un control de seis alternancias efectuadas dentro de la página se mantuvieron en 735 y 252. Se cambió el test para leer la liberación dentro del navegador sin pasar el lienzo retirado al proceso de automatización. El crecimiento lineal dejó de reproducirse. La comprobación de teclado y radios mediante automatización se conserva en las pruebas funcionales.
