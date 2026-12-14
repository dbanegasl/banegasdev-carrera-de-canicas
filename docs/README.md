# Documentación de Carrera de Canicas

Estos documentos recogen cómo funciona el juego, por qué está diseñado así y cómo ampliarlo sin romperlo. Están escritos para alguien que llega nuevo al proyecto.

## Por dónde empezar

| Si quieres… | Lee |
|---|---|
| Entender el código en 15 minutos | [01-arquitectura](01-arquitectura.md) |
| Añadir un mapa, tramo, criatura o caja | [09-guia-para-ampliar](09-guia-para-ampliar.md), y luego el documento del tema |
| Saber por qué una medida vale lo que vale | [08-investigacion-y-lecciones](08-investigacion-y-lecciones.md) |
| Comprobar que tu cambio no rompió nada | [07-pruebas-y-herramientas](07-pruebas-y-herramientas.md) |
| Ver qué falta o qué ideas hay | [10-historial-y-pendientes](10-historial-y-pendientes.md) |

## Índice

1. [Arquitectura](01-arquitectura.md): un archivo, secciones del script, determinismo y semillas, separación simulación/espectáculo, estado y fases.
2. [Mundo y generación](02-mundo-y-generacion.md): unidades, primitivas, salida, catálogo de 15 tramos, 8 mapas, composición, límites de tiempo.
3. [Física y reglas](03-fisica-y-reglas.md): paso de simulación, constantes, zonas, cajas, anti-atasco, fin de carrera, ranking y puntos.
4. [Criaturas y jefes](04-criaturas-y-jefes.md): tabla `CR`, comportamientos, parámetros.
5. [Render, cámara e interfaz](05-render-camara-ui.md): canvas, cámara, efectos, pantallas, opciones guardadas.
6. [Audio y música](06-audio-y-musica.md): efectos sintetizados y secuenciador de música.
7. [Pruebas y herramientas](07-pruebas-y-herramientas.md): `tools/`, cómo leer las cifras, valores de referencia.
8. [Investigación y lecciones](08-investigacion-y-lecciones.md): fallos encontrados simulando y reglas de diseño que salieron de ahí.
9. [Guía para ampliar](09-guia-para-ampliar.md): recetas paso a paso y lista de comprobación.
10. [Historial y pendientes](10-historial-y-pendientes.md): etapas del proyecto, limitaciones, ideas.

## Vocabulario

| Término | Significado |
|---|---|
| Tramo / sección | Bloque de obstáculos de un tipo (`pegs`, `zigzag`…), de 4 a 13 m de alto |
| Hueco | Espacio entre tramos: vacío, con fila de cajas o con una criatura |
| Zona | Área no sólida que actúa sobre la canica (turbo, corriente, portal, caja…) |
| Cuerpo cinemático | Obstáculo que se mueve según el tiempo (aspa, péndulo, plataforma) |
| Patada | Empujón del sistema anti-atasco a una canica que lleva 3 s sin avanzar |
| Semilla | Texto del que sale todo el azar de la carrera |
| Espectáculo | Todo lo que se ve y se oye pero no cambia el resultado |

## Cómo mantener esta carpeta

- Si cambias una regla o una constante, actualiza el documento que la menciona en el mismo cambio.
- Las cifras de referencia de [07](07-pruebas-y-herramientas.md) se regeneran con `deno run -A tools/sim.mjs`; anota la fecha al actualizarlas.
- Lo que aprendas depurando (un atasco, un desequilibrio) va a [08](08-investigacion-y-lecciones.md) con el síntoma, la causa y el arreglo.
- `CLAUDE.md`, en la raíz, es el resumen en inglés para asistentes de código; debe coincidir con lo que dice aquí.
