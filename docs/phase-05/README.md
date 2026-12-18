# SYSTEMS / IN MOTION · Estudios 3D

[Ver la grabación en MP4](experience.mp4) · [Dirección de arte](../art-direction.md) · [Decisión técnica](../architecture.md)

Chrome grabó las tres vistas desde el servidor local a 1440 × 900. El vídeo de 16,96 s se codificó en H.264 a 1152 × 720, 24 fps y 4,95 MB. El recorrido pulsa los controles de Identity y mueve la cámara de los dos estudios locales. Los cortes entre páginas son parte de la grabación. La fase 05 no implementa aún la transición narrativa entre escenas.

## Revisar en el equipo de desarrollo

Desde la raíz, con Node 24 y las dependencias del lockfile instaladas, ejecutar `npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort` si el servidor está apagado. Abrir un perfil limpio o elegir Experiencia en la cabecera. La opción de movimiento reducido del sistema activa el póster automáticamente. [Acceso privado por SSH](../phase-03/README.md#revisión-desde-otro-equipo).

| Estudio local | Escritorio | Móvil | Estrecho |
| --- | --- | --- | --- |
| [Identity](http://127.0.0.1:5173/?lang=es) | [1440](identity-1440.jpg) | [390](identity-390.jpg) | [320](identity-320.jpg) |
| [Infrastructure](http://127.0.0.1:5173/?study=infrastructure&lang=es) | [1440](infrastructure-1440.jpg) | [390](infrastructure-390.jpg) | [320](infrastructure-320.jpg) |
| [Intelligence](http://127.0.0.1:5173/?study=intelligence&lang=es) | [1440](intelligence-1440.jpg) | [390](intelligence-390.jpg) | [320](intelligence-320.jpg) |

En Identity, pasar el puntero sobre la escultura y desplazarse verticalmente. Los botones alternan [grafito](identity-1440.jpg), [malla](form-1.jpg), [partículas](form-2.jpg) y [fragmentos](form-3.jpg). «Imagen fija» descarga los recursos del motor y deja el póster visible. En los otros dos estudios, usar el control de cámara con las flechas o arrastrarlo. Las URL de estudio se interpretan solo en loopback y no alteran las rutas públicas.

![Prueba arquitectónica](infrastructure-1440.jpg)
![Trayectorias matemáticas](intelligence-1440.jpg)

## Resultados

Chrome 158.0.8127.108 sin interfaz, Windows, ANGLE D3D11 sobre RTX 4060. Una pasada a DPR 1 por tamaño en Vite preview, sin limitar CPU ni red. Tras estabilizar cada vista 1,55 s se registraron intervalos de requestAnimationFrame durante dos segundos. Las cifras describen la cadencia de Chrome. No miden la presentación física de la pantalla ni representan una GPU de teléfono.

| Escena | 1440 × 900 | 390 × 844 | 320 × 844 | Llamadas de dibujo iniciales | Heap JS observado |
| --- | ---: | ---: | ---: | ---: | ---: |
| Identity · grafito | 56,6 fps | 57,2 fps | 56,9 fps | 1 | 10 MB |
| Infrastructure | 56,5 fps | 57,1 fps | 57,1 fps | 2 | 14–18 MB |
| Intelligence | 56,8 fps | 57,0 fps | 57,3 fps | 2 | 14–24 MB |

El p95 fue 18,0–18,1 ms. El escritorio queda por debajo del objetivo de 60 fps, cerca del resultado previo de 56,5 fps. Las ventanas estrechas superan los 30 fps en este equipo. El heap es una lectura aproximada de performance.memory. No corresponde a VRAM ni a una medición de fugas a largo plazo.

En las nueve combinaciones se comprobó el cambio de tamaño, el paso al póster, el regreso a 3D y la pérdida y recuperación explícita del contexto. Los contadores de geometrías y texturas de Three.js retornaron a cero tras liberar la escena. En Identity también se ensayaron los cuatro estados, un diálogo y la salida del lienzo del área visible. El navegador mantuvo los accesos profesionales al simular WebGL ausente. No se detectó desbordamiento horizontal en esos tamaños.

### Comparación con la imagen fija

El [recorrido de scroll](../../tests/performance.cjs) usa tres segundos y dos alturas de pantalla de ida y vuelta. Se abrió cada modo en un contexto vacío. Las solicitudes se contabilizaron a 1,6 s de encontrar el título e incluyen recursos externos. Esta muestra se tomó antes del ajuste final de cierre del índice, que no cambia la escena.

| Entrada | 1440 · fps / solicitudes | 390 · fps / solicitudes |
| --- | ---: | ---: |
| Professional | 55,0 / 10 | 56,5 / 8 |
| Experience con WebGL | 57,0 / 14 | 56,8 / 13 |
| Experience con movimiento reducido | 55,4 / 11 | 56,9 / 10 |

Una pasada no demuestra una ventaja de rendimiento. La vista interactiva añade la posibilidad de inspeccionar la misma superficie en cuatro representaciones y cambiar el ángulo. El póster conserva la pieza de grafito sin actividad continua. Se mantiene la opción interactiva y la elección de imagen fija.

### Descarga y regresión

Vite 8.4.0 informó 107,15 kB JS y 7,09 kB CSS gzip compartidos. En Experience se añaden 45,10 kB de movimiento, 122,38 kB del motor y 2,52 kB de Identity, en total 170,00 kB gzip adicionales. Las otras dos escenas se piden por separado. Los pósteres ocupan entre 28 y 128 kB cada uno. El estudio inicial genera su geometría en el navegador y no solicita modelos externos. En entrada directa Professional y movimiento reducido no solicitaron los módulos 3D o GSAP.

### Reproducción de pruebas

Preparar Chrome, Playwright Core y FFmpeg según [fase 04](../phase-04/README.md#reproducción-desde-la-raíz-en-powershell). Con Vite preview en 4173 y NODE_PATH apuntando al directorio aislado de pruebas:

```powershell
node tests/regression.cjs
node tests/motion.cjs
node tests/performance.cjs
node tests/performance.cjs --static
node tests/scenes.cjs
node tests/capture.cjs --scenes
```

Los dos últimos comandos regeneran capturas y vídeo. Para renovar los pósteres se puede ejecutar `node tests/scenes.cjs --posters` y recompilar. No se necesita material privado para construir, probar o revisar las escenas. Los recursos de Identity publicados son exclusivamente abstractos.
