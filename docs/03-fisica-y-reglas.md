# 3. Física y reglas de carrera

## Constantes

| Constante | Valor | Qué controla |
|---|---|---|
| `H` | 1/480 s | Paso fijo de simulación |
| `G` | 6,5 m/s² | Gravedad |
| `MAXV` | 8,5 m/s | Velocidad máxima normal |
| `MAXV_T` | 11 m/s | Velocidad máxima con turbo o impulso (`fast`) |
| `TURBO_A` | 7 m/s² | Empuje extra del turbo |
| `DAMP` | 0,25 /s | Amortiguación general |
| `FRICTION` | 0,45 | Fricción tangencial en los contactos |
| `BOX_R`, `BOX_RESPAWN` | 0,36 m, 5 s | Radio y reaparición de una caja |
| `BOMB_R` | 3,2 m | Radio de la bomba |

Rebote (`e`) de cada pieza: clavos 0,45; bumpers 0,85; rampas 0,25–0,3; canica contra canica 0,55; paredes 0,3.

## Un paso de simulación (`step`)

1. Avanza `simT` (y `raceT` si ya hay carrera). Mueve cuerpos cinemáticos y criaturas; dispara la onda de los jefes fijos cuando toca.
2. **Integra** cada canica: gravedad, turbo, contadores (`turbo`, `fast`, `stun`, `mcd`), amortiguación, tope de velocidad y posición.
   - El tope sube a `MAXV_T` mientras haya `turbo` o `fast`, y luego baja a `MAXV` a razón de 10 m/s por segundo.
   - `stun` añade una amortiguación fuerte (6 /s).
3. **Canica contra canica**: se ordenan por `y` (inserción, casi gratis entre pasos) y solo se comparan las que están a menos de un diámetro en vertical.
4. **Obstáculos**: segmentos y clavos de la banda de la canica. Una canica `ghost` se los salta.
5. **Zonas** de la banda (también para las fantasma).
6. **Paredes**, techo y suelo.
7. **Meta y anti-atasco** (abajo).
8. Cada 120 pasos (0,25 s), `sampleRace` actualiza líder y estadísticas.

`resolveContact` devuelve la fuerza del impacto; bumpers y lanzadores imponen una velocidad mínima de salida de 5,5 m/s.

## Zonas

Los rectángulos tienen `x0, y0, x1, y1`; los círculos, `x, y, r`.

| `k` | Forma | Efecto |
|---|---|---|
| `boost` | Rectángulo | Acelera hacia abajo (`a = 8`) y activa `fast` |
| `flow` | Rectángulo | Empuje lateral: hacia el centro si `a > 0`, hacia las paredes si `a < 0` |
| `slow` | Rectángulo | Amortiguación de 4,5 /s (velocidad de caída ≈ 1,4 m/s) |
| `jet` | Rectángulo | Cuando está activo (`jetOn`), empuja hacia arriba hasta 3,5 m/s y un poco hacia fuera del eje |
| `portal` | Círculo | Teletransporta a `tx, ty` conservando algo de velocidad |
| `box` | Círculo | Caja sorpresa; reaparece a los 5 s |
| `mob` | (criatura) | Ver [04](04-criaturas-y-jefes.md) |

## Cajas sorpresa (`applyItem`)

El contenido se sortea de `ITEMS`, donde turbo y rayo aparecen dos veces:

| Caja | Probabilidad | Efecto |
|---|---|---|
| ⚡ Turbo | 2/7 | 1,8 s de turbo |
| 🌩️ Rayo | 2/7 | Aturde 1,6 s a la canica más adelantada que vaya al menos 1,5 m por delante. Si quien la abre ya es líder, recibe turbo |
| 💣 Bomba | 1/7 | Empuja a las canicas en 3,2 m a la redonda; quien la abre recibe 0,8 s de turbo |
| 👻 Fantasma | 1/7 | 0,9 s atravesando obstáculos |
| 🔀 Intercambio | 1/7 | Cambia de sitio con una de las 4 canicas más cercanas que vayan al menos 2 m por delante. Si no hay ninguna, turbo |

El rayo y el intercambio favorecen a los rezagados: son el mecanismo que mantiene apretado al pelotón.

## Anti-atasco

Una canica que en 3 s no supera en 0,3 m su mejor marca recibe una patada: velocidad lateral al azar (±3 m/s) y un empujón hacia arriba (2–4 m/s). El siguiente control llega 1,4 s después. A la tercera patada seguida se vuelve fantasma 0,7 s y atraviesa lo que la retenía.

Usa el generador de la carrera, así que es reproducible. Las herramientas cuentan patadas para detectar tramos problemáticos; ver cómo interpretarlas en [07](07-pruebas-y-herramientas.md).

## Fin de carrera

La carrera termina con la primera de estas condiciones:

1. **Han llegado todas menos una**: se cierra 2 s después. El último puesto ya está decidido, así que no se le espera.
2. Han pasado `world.closeAfter` segundos desde que llegó la primera.
3. Se alcanza el tope `world.maxT`.
4. Alguien pulsa 🏁 dos veces.

## Ranking y puntos

- `getRanking`: primero las que llegaron, por orden de llegada; después el resto, por distancia recorrida.
- Puntos por carrera: el 1.º recibe tantos puntos como jugadores haya, el 2.º uno menos, y así.
- Ranking final del torneo: puntos, luego victorias, luego mejor puesto, luego orden de inscripción.
- En la tabla, quien no cruzó la meta aparece como "Último · X m" si es el único, o "No llegó · X m" si hubo cierre por tiempo.

## Premios de la pantalla de resultados

| Premio | Criterio | Mínimo para concederlo |
|---|---|---|
| 👑 Más tiempo en punta | `leadT` | 0,9 s |
| 🚀 Remontada | Peor puesto (después del segundo 4) menos puesto final | 2 puestos |
| 💥 Rey del pinball | Rebotes en bumpers y lanzadores | 3 |
| 🎁 Acaparador | Cajas abiertas | 2 |

## Campos de una canica

Posición y velocidad (`x, y, vx, vy, rot`), estado de carrera (`finished, finishT, best, lastProg, kicks, rank`), efectos (`turbo, fast, stun, ghost, mcd, cap`), estadísticas (`hits, items, leadT, worst`) y datos de dibujo (`color, hue, sw, tr`).
