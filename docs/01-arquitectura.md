# 1. Arquitectura

## Un solo archivo

`index.html` contiene el HTML de las pantallas, el CSS y un único `<script>` con `'use strict'`. No hay compilación ni dependencias, salvo la fuente "Fredoka" de Google Fonts (si no carga, se usa la del sistema).

Estilo del código: denso, funciones de una línea cuando caben, `$ = id => document.getElementById(id)` para el DOM, comentarios y textos en español.

## Secciones del script

El script está dividido por rótulos `/* ===== NOMBRE ===== */`. En orden:

| Rótulo | Contenido |
|---|---|
| CONSTANTES | Medidas, física, `MAPS`, `SECT_LEN`, `SLOW_T`, `ITEMS`, tabla de criaturas `CR` |
| RNG | `hashStr`, `mulberry32`, `makeRng` |
| MUNDO | `updateBody`, `placeKin`, `updateMob`, `buildWorld` (generación), `createMarbles` |
| FÍSICA | `resolveContact`, `collideSeg`, `collidePeg`, zonas, `applyItem`, `mobTouch`, `stomp`, `step`, `getRanking`, `sampleRace` |
| AUDIO | `tone`, `noise`, efectos `sfx*`, música (`MUS`, `newSong`, `musicStep`, `musicTick`) |
| ESTADO DEL JUEGO | `ST`, `phase`, cámara, utilidades, avisos (`toast`, `banner`) |
| EFECTOS | Partículas `FX`, confeti, ganchos `ev*` |
| carrera / resultados / HUD / cámara | `startTournament`, `startRound`, `finishRound`, tablas, botones, `updateCamera`, `updateFinale` |
| RENDER | `sprite`, `drawAmbient`, `render` |
| BUCLE | `frame` |
| SETUP UI | Pantalla de inicio, opciones, arranque |

## Determinismo

La promesa "misma semilla + mismos jugadores + mismas opciones = misma carrera" es una función del producto, no un detalle técnico. Tres cosas la sostienen:

1. **Azar con semilla.** `makeRng(texto)` devuelve un generador (`f`, `rnd`, `int`, `pick`, `chance`, `shuffle`). Todo lo que afecta a la simulación sale de ahí.
2. **Paso fijo.** La física avanza siempre `H = 1/480` s. `frame()` acumula tiempo real y ejecuta los pasos que quepan (máximo 400 por fotograma), así que el resultado no depende de los fps ni de la velocidad elegida.
3. **Orden estable.** No se itera sobre estructuras sin orden definido dentro de la simulación.

### De dónde sale cada semilla

| Qué | Texto de la semilla |
|---|---|
| Trazado del mapa | `semilla + '#' + ronda`, y dentro de `buildWorld` se añade `'|map' + índiceDeMapa` |
| Salida, patadas anti-atasco, cajas, efectos de criaturas | `semilla + '|race' + ronda + '|' + nonce` (`nonce` sube en cada "Revancha") |
| Orden de mapas del torneo | `semilla + '|tour'` |

### Dónde sí vale `Math.random()`

Solo en lo que no cambia el resultado: partículas, tono de los efectos de sonido, la música, generar una semilla nueva, el botón "Mezclar" de la pantalla de inicio.

### Qué cambia la carrera y qué no

| Cambia el trazado | Cambia la carrera pero no el trazado | No cambia nada |
|---|---|---|
| Semilla, mapa, largo, número de jugadores | Cajas sí/no, criaturas sí/no, "Revancha" | Música, cámara lenta, sacudidas, velocidad, cámara, pausa |

`buildWorld` consume los mismos valores del generador con o sin cajas y criaturas; por eso apagarlas deja los obstáculos en su sitio (y los huecos de las criaturas, vacíos).

El número de jugadores sí cambia el trazado: decide la altura de la parrilla de salida y el ancho de los embudos.

> Cualquier cambio en `buildWorld` o en los pesos de un mapa hace que las semillas antiguas generen mapas distintos. Ver la idea de versionar el generador en [10-historial-y-pendientes](10-historial-y-pendientes.md).

## Simulación y espectáculo

La regla es de sentido único:

```
step()  ──avisa──▶  evHit, evTick, evClack, evPortal, evItem, evMob, evStomp, evLeader, onFinish
                         │
                         ▼
              partículas, avisos, sonidos, sacudidas
```

- `step` y lo que llama nunca leen nada de la capa de efectos.
- Un gancho `ev*` puede usar `Math.random()`, `performance.now()` y la cámara, pero no puede mover una canica ni consumir el generador de la carrera.
- La cámara lenta de la meta (`updateFinale` → `slowK`) y el vuelo inicial (`phase === 'intro'`) solo estiran o retrasan el tiempo real.
- Las estadísticas de los premios (`leadT`, `worst`, `hits`, `items`) se muestrean dentro de la simulación cada 120 pasos (`sampleRace`), no por fotograma, para que también sean reproducibles.

Esta separación es lo que permite simular carreras sin navegador: `tools/load.mjs` ejecuta el script con un DOM falso y los ganchos no hacen nada útil, pero la física corre igual.

## Estado y fases

`ST` guarda la configuración y el torneo: jugadores, modo (`single` / `tour`), semilla, lista de mapas, ronda, `nonce`, resultados por ronda, totales acumulados y las opciones (`len`, `items`, `mobs`, `music`, `slowmo`, `shake`).

`phase` recorre: `setup → intro → countdown → race → results`.

| Fase | Qué pasa |
|---|---|
| `setup` | Pantalla de inicio; no hay mundo |
| `intro` | Tarjeta con el nombre del mapa y vuelo de cámara de meta a salida (2,6 s, se salta con clic o Espacio); la simulación no corre |
| `countdown` | La simulación corre 3 s con la compuerta cerrada para que las canicas se asienten |
| `race` | Se abren las compuertas; corre hasta que se cumple una condición de fin |
| `results` | Tabla, podio, premios y acciones |

Flujo: `startTournament` elige los mapas → `startRound` construye mundo y canicas y estrena canción → cuenta atrás → carrera → `finishRound` calcula puestos y puntos → acciones del panel (`next`, `final`, `rematch`, `newmap`, `newtour`, `copy`, `copyfinal`, `home`).

## Variables globales de la simulación

`world`, `marbles`, `order` (canicas ordenadas por `y` para el barrido de colisiones), `finishOrder`, `simT` (tiempo de simulación desde el inicio de la cuenta atrás), `raceT` (tiempo de carrera), `rng` (generador de la carrera), `tick`, `simLeader`, `firstFinishT`.
