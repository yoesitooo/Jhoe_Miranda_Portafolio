# Revisión visual · Fase 03

Abrir [inicio ES](http://127.0.0.1:5173/?lang=es), [inicio EN](http://127.0.0.1:5173/?lang=en) o [LexAI](http://127.0.0.1:5173/proyectos/lexai?lang=es) en el equipo de desarrollo. Una ventana privada nueva permite comprobar la primera visita. Para reiniciar el servidor desde la raíz con las dependencias instaladas:

```powershell
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

## Capturas de Chrome local

| Vista | 1440 × 900 ES | 1440 × 900 EN | 390 × 844 ES | 390 × 844 EN |
| --- | --- | --- | --- | --- |
| Experience | [Abrir](experience-1440-es.png) | [Open](experience-1440-en.png) | [Abrir](experience-390-es.png) | [Open](experience-390-en.png) |
| Professional | [Abrir](professional-1440-es.png) | [Open](professional-1440-en.png) | [Abrir](professional-390-es.png) | [Open](professional-390-en.png) |
| Catálogo en Experience | [Abrir](projects-1440-es.png) | [Open](projects-1440-en.png) | [Abrir](projects-390-es.png) | [Open](projects-390-en.png) |

## Recorrido de comprobación

1. Entrar por inicio sin preferencias. Con Tab llegar al selector y elegir Profesional con flecha derecha. Recargar y verificar el índice claro. Cambiar a inglés y descargar el CV.
2. Abrir Projects, seleccionar Backend y abrir Relevo con Enter. Escape debe recuperar el filtro y el foco. Abrir el enlace directo en una pestaña nueva.
3. Repetir con movimiento reducido. Comprobar que el menú se abre y cierra con teclado y que las acciones siguen disponibles a ancho estrecho.

## Revisión desde otro equipo

Si ya hay acceso SSH autorizado al equipo de desarrollo por una red privada, ejecutar en el equipo revisor, sustituyendo usuario y equipo:

```sh
ssh -N -L 127.0.0.1:5174:127.0.0.1:5173 usuario@equipo
```

Abrir http://127.0.0.1:5174/ en el equipo revisor y cerrar el túnel con Ctrl+C al terminar. Mantener Vite en loopback. No se necesita abrir el puerto del servidor a Internet. Sin SSH privado se puede revisar la galería en GitHub.
