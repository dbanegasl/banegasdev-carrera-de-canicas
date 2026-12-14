# Cómo mejorar Carrera de Canicas

<!-- by Claude Opus 5.5 · 14 dic 2026 -->

¡Gracias por venir! Este juego empezó en el canal [Banegas Dev](https://www.youtube.com/@BanegasDev) y ahora lo hacemos entre todos. Daniel revisa los aportes, elige cuáles entran y decide cuándo sale cada versión en [banegas.dev](https://banegas.dev). **Si tu aporte entra, tu nombre aparece en la página del juego**, y los mejores se muestran en los videos del canal.

No hace falta ser experto. Puedes usar la IA que quieras (Claude, ChatGPT, Gemini, Copilot…): el archivo [AGENTS.md](AGENTS.md) le explica el juego. Lo que importa es que el resultado funcione, se entienda y sea divertido.

## Qué puedes aportar

| Aporte | Dificultad | Dónde se explica |
|---|---|---|
| Un mapa nuevo (colores, ambiente, qué tramos usa) | ⭐ fácil | [Guía para ampliar → mapa](docs/09-guia-para-ampliar.md#añadir-un-mapa) |
| Una caja sorpresa | ⭐⭐ | [Guía para ampliar](docs/09-guia-para-ampliar.md) |
| Una criatura o un jefe | ⭐⭐ | [Criaturas y jefes](docs/04-criaturas-y-jefes.md) |
| Un tipo de tramo (obstáculos nuevos) | ⭐⭐⭐ | [Guía para ampliar → tramo](docs/09-guia-para-ampliar.md#añadir-un-tipo-de-tramo) |
| Arreglar un error o mejorar en el teléfono | depende | [Issues abiertos](../../issues) |

¿Buscas por dónde empezar? Mira los issues con la etiqueta **`buena-primera-contribución`**. Si tienes otra idea, abre antes un issue con la plantilla «Idea» y la comentamos: así no trabajas en algo que después no encaja.

## Paso a paso

1. **Haz un fork** del repositorio y clónalo.
2. **Abre `index.html`** en el navegador. Es el juego completo, en un solo archivo, sin instalar nada.
3. **Haz tu cambio** en una rama con un nombre claro, por ejemplo `mapa-desierto`.
4. **Pruébalo jugando**: con 2 nombres y con muchos (prueba 50), en computador y en teléfono.
5. **Pasa las pruebas automáticas** si puedes. Necesitas [Deno](https://deno.com):
   ```sh
   sh tools/verificar.sh
   ```
   Si no puedes correrlas, no pasa nada: se ejecutan solas en GitHub cuando abres el pull request.
6. **Añade tu nombre** a `comunidad.json`, dentro de `aportes`:
   ```json
   {"github": "tu-usuario", "nombre": "Cómo quieres aparecer", "aporte": "Mapa «Desierto de Sal»", "pr": 0}
   ```
   Deja `pr` en 0; se completa al fusionar.
7. **Abre el pull request** y rellena la plantilla. Si puedes, adjunta una captura o un GIF.

## Reglas del juego (no se rompen)

1. **Determinismo.** Todo lo que afecta a la carrera usa el generador con semilla, nunca `Math.random()` ni el reloj. Misma semilla y mismos nombres tienen que dar la misma carrera: así se puede comprobar un resultado en directo.
2. **La física y el espectáculo van separados.** Los efectos pueden mirar la física, nunca cambiarla.
3. **Un solo archivo y sin librerías.** Nada de cargar scripts, imágenes ni datos de otros sitios: el juego tiene que funcionar sin internet (salvo la fuente Fredoka). Las pruebas lo comprueban.
4. **Sin rastreo.** Nada de analítica, anuncios, cookies ni envío de datos.
5. **Apto para toda la familia.** Lo juegan niños.
6. **En español.** Textos del juego y comentarios del código.
7. **Los nombres de jugadores** que se pintan como HTML pasan por `escapeHtml`.

## Cómo se elige y se publica

- Daniel revisa cada pull request. Puede pedir cambios, unir ideas parecidas o dejar uno para más adelante. Que no entre no quiere decir que esté mal: a veces no encaja todavía.
- **Fusionar no publica.** El juego de [banegas.dev](https://banegas.dev/juegos/carrera-de-canicas/) se actualiza cuando Daniel crea una nueva versión (*release*). Cada versión dice qué aportes trae y de quién.
- Al aceptar tu aporte, aceptas publicarlo con la [licencia MIT](LICENSE) del proyecto.

## Dudas

Abre un issue o comenta en el video del canal. Y lee la [convivencia](CODE_OF_CONDUCT.md): aquí se aprende juntos.
