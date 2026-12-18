# Coordinación mediante GitHub

El responsable de integración consulta las instrucciones del repositorio, issues y PR abiertos, comentarios y revisiones antes de cada fase aprobada. Vincula la tarea a su referencia de GitHub cuando exista. Si no hay tarea publicada, registra el alcance autorizado por el propietario. Un issue abierto no autoriza iniciar la siguiente fase.

| Responsable | Ámbito propuesto | Entrega |
| --- | --- | --- |
| Principal | Integración, rutas, contenido, i18n, configuración, dependencias, CSS global, SEO y docs | Define alcance, revisa diff y pruebas, registra estado y publica solo lo autorizado. |
| Editorial | Páginas y componentes asignados, estilos locales | DOM semántico, navegación, textos del proveedor y estados responsive. |
| Movimiento | src/motion | Transiciones cancelables y limpieza de listeners, temporizadores y animaciones. |
| 3D | src/experience y recursos acordados | Escena diferida, presupuesto medido, alternativa estática y liberación de recursos GPU. |

## Contratos propuestos

1. Antes de editar, acordar archivos exclusivos, entradas, salida y criterio de aceptación. Elevar cambios compartidos al principal. Ningún agente modifica por su cuenta el lockfile o el contenido factual.
2. Editorial proporciona referencias a elementos y la clave de capítulo derivada del primer segmento. Router conserva la URL y el estado de proyecto. LangProvider conserva el idioma. Ningún efecto reescribe la ruta ni clona controles.
3. Movimiento recibe elemento, capítulo y preferencia de movimiento. Devuelve una función de limpieza idempotente compatible con StrictMode. Solo controla propiedades acordadas. No captura el desplazamiento nativo.
4. La escena recibe progreso normalizado de 0 a 1 y señal de pausa. Se pausa con modal abierto o pestaña oculta. El lienzo decorativo queda fuera del foco y del árbol accesible. Un fallo conserva el DOM operativo.
5. Cada entrega informa archivos, decisión, pruebas, riesgos y modo de reversión. El principal revisa conflictos, actualiza [progreso](progress.md) y deja la fase siguiente en espera. Registrar bloqueos con evidencia y condición de desbloqueo.
