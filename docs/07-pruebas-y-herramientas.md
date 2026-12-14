# 7. Pruebas y herramientas

El juego no tiene pruebas dentro del propio archivo. La verificación se hace con los scripts de `tools/`, que cargan el `<script>` de `index.html` y lo ejecutan sin navegador.

## Requisitos

- **Deno** (no se usa Node).
- **Google Chrome** en `/Applications`, solo para `navegador.mjs` (la ruta está pensada para macOS; en otro sistema hay que cambiarla en la línea que lanza Chrome).

## Cómo funciona `load.mjs`

Extrae el `<script>` del HTML y lo ejecuta en `node:vm` con un DOM falso (un `Proxy` que acepta cualquier llamada). Como la simulación no depende de la capa de efectos, la física corre exactamente igual que en el navegador. Una carrera de 100 m con 24 canicas tarda unas décimas de segundo.

```js
import {load} from './load.mjs';
const T = load();
const a = T.race(mapa, 'SEMILLA', 24, {len: 100});   // items y mobs activados por defecto
// a.sig     firma del resultado (orden y tiempos): sirve para comparar dos carreras
// a.first   tiempo del ganador · a.last  tiempo al cerrar · a.kicks  patadas anti-atasco
// a.ev      recuento de eventos: cajas, portales, criaturas, 'lead' (cambios de líder)
// a.nan     true si alguna posición dejó de ser un número
```

`T.race` acepta una función que se llama en cada paso, para medir lo que haga falta. `T` expone además `buildWorld`, `createMarbles`, `step`, `world`, `marbles`, `finishOrder`, `MAPS`, `CR` y `SECT_LEN`.

La carrera simulada termina igual que la real: cuando han llegado todas menos una.

## Las herramientas

| Comando | Qué comprueba | Tiempo | Resultado esperado |
|---|---|---|---|
| `sh tools/verificar.sh` | Las cuatro siguientes, seguidas | ~3 min | Ningún problema ni hallazgo |
| `deno run -A tools/regresion.mjs` | Cada mapa en los 4 largos: termina, sin NaN, repetible, trazado igual sin cajas/criaturas, salida centrada | ~1 min | `problemas: 0` |
| `deno run -A tools/auditoria.mjs` | Geometría de 200 mundos: huecos menores que una canica, cajas o portales sobre sólidos, piezas fuera de su tramo, filas descentradas | ~1 min | `sin hallazgos` |
| `deno run -A tools/auditoria-criaturas.mjs` | El recorrido real de cada criatura contra obstáculos fijos y móviles | ~1 min | `sin hallazgos` |
| `deno run -A tools/equidad.mjs` | 480 carreras: puesto medio según el lado y la fila de salida; determinismo | ~30 s | Izquierda y derecha a ±0,3 de 12,5 |
| `deno run -A tools/sim.mjs [largo] [semillas] [canicas]` | Ritmo, emoción y atascos por mapa y por tipo de tramo | ~20 s | Ver cifras de referencia |
| `deno run -A tools/atascos.mjs zigzag,cavern` | Dónde caen las patadas dentro de un tipo de tramo | ~15 s | Diagnóstico |
| `deno run -A tools/traza.mjs 0 S2 zigzag` | Los últimos 4 s de una canica antes de una patada, con lo que tenía cerca | segundos | Diagnóstico |
| `deno run -A tools/navegador.mjs F` | Chrome sin ventana: capturas, errores de consola, fps (escenarios A–F) | 20 s – 4 min | `errores: ninguno` |

Las capturas de `navegador.mjs` van a `tools/capturas/` salvo que se indique otra carpeta.

## Cómo leer `sim.mjs`

Por mapa:

| Columna | Significado | Qué buscar |
|---|---|---|
| `1°(s)` y `min-máx` | Tiempo del ganador | Mapas parecidos entre sí |
| `s/m` | Segundos por metro del ganador | 0,24–0,32 |
| `dif1-2` | Segundos entre el 1.º y el 2.º | Cuanto menor, más emoción en la meta |
| `cierre` | Segundos entre el ganador y el final de la carrera | — |
| `cambios-líder` | Cambios de líder por carrera | Alrededor de 30 en 100 m |
| `patadas/100cs` | Patadas por cada 100 canicas·segundo | Por debajo de ~2,5 |

Por tramo: `s/m` es lo que tarda una canica en cruzarlo (caída libre ≈ 0,12) y `patadas por 100 pasadas` indica atascos.

### Interpretar las patadas

Una patada significa "3 s sin avanzar", que no siempre es un atasco:

- **Tapón real** (zigzag antiguo): muchas patadas en el mismo punto, canicas quietas con vecinas alrededor. Hay que arreglar la geometría.
- **Equilibrio** (clavo central en corriente convergente): canica sola, quieta, sobre un clavo.
- **Rebote** (bumpers): canica sola, en movimiento, lejos de todo. No es un fallo: el bumper la mandó hacia arriba.

`atascos.mjs` distingue los tres casos por el contexto, y `traza.mjs` enseña el recorrido.

## Cifras de referencia

Medidas el 14 de noviembre de 2026 con `sim.mjs 100 6 24` (100 m, 6 semillas, 24 canicas).

| Mapa | Ganador (s) | s/m | Dif. 1.º–2.º (s) | Cambios de líder | Patadas /100 cs |
|---|---|---|---|---|---|
| Cascada de Clavos | 30 (24–36) | 0,30 | 1,54 | 31,5 | 2,10 |
| Zigzag Andino | 30 (18–37) | 0,30 | 1,26 | 25,8 | 0,65 |
| Molinos de Viento | 26 (18–33) | 0,26 | 1,00 | 25,8 | 0,78 |
| Caos Volcánico | 26 (19–33) | 0,26 | 0,59 | 30,2 | 0,59 |
| Arcade Neón | 26 (19–34) | 0,26 | 1,47 | 32,3 | 2,10 |
| Portal Cósmico | 24 (18–35) | 0,24 | 1,61 | 27,0 | 0,44 |
| Arrecife Abisal | 25 (21–30) | 0,25 | 1,34 | 36,2 | 2,16 |
| Caverna de Cristal | 32 (26–38) | 0,32 | 0,90 | 30,8 | 1,74 |

| Tramo | s/m | Patadas por 100 pasadas |
|---|---|---|
| zigzag | 0,71 | 2,2 |
| cavern | 0,61 | 4,4 |
| funnel | 0,55 | 0,9 |
| pegs | 0,51 | 2,1 |
| kelp | 0,42 | 0,3 |
| flippers | 0,37 | 6,3 |
| currents | 0,36 | 1,8 |
| bumpers | 0,34 | 14,1 (rebotes, no tapones) |
| jets | 0,33 | 1,0 |
| sliders | 0,30 | 2,6 |
| lanes | 0,28 | 2,3 |
| portals | 0,27 | 0,0 |
| spinners | 0,24 | 3,2 |
| boost | 0,22 | 0,0 |
| pendulums | 0,20 | 0,2 |
| arena de criatura | 0,19 | 0,8 |
| arena de jefe | 0,17 | 1,9 |

Tiempo del ganador según el largo (una semilla; 24 canicas, 12 en 500 m):

| Largo | Más rápido | Más lento |
|---|---|---|
| 50 m | 7 s | 18 s |
| 100 m | 17 s | 35 s |
| 200 m | 39 s (Volcán) | 61 s (Cascada) |
| 500 m | 132 s (Arrecife) | 190 s (Andino) |

Otras referencias:

- Equidad: puesto medio 12,51 saliendo por la izquierda y 12,49 por la derecha; fila de abajo 11,73 y fila de arriba 13,36 (salir delante ayuda un poco, como es natural).
- Determinismo: 24 de 24 repeticiones idénticas.
- Rendimiento en Chrome sin ventana: 60 fps con 200 canicas a 3x (versión actual, escenario B). Con 500 m y 100 canicas a 5x también dio 60 fps, pero esa medida es de la etapa 2 y no se ha repetido tras añadir los mapas nuevos (escenario D).
- Con 200 canicas en 100 m: todas terminan en los 8 mapas; el embudo va a 0,48 s/m.

## Limitaciones

- El audio va silenciado en las pruebas de navegador: se mide el nivel, no se escucha.
- Las pruebas de navegador usan el Chrome local. Una extensión de Chrome conectada a otra máquina no puede abrir `file://` ni `localhost` de este equipo.
- Los fps se miden en Chrome sin ventana y pueden diferir de un equipo real con OBS abierto.
- En macOS no existe el comando `timeout`; para limitar un proceso: `(cmd & pid=$!; (sleep N; kill $pid) & wait $pid)`.
