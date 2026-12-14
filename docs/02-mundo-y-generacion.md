# 2. Mundo y generación

Todo lo de este documento ocurre en `buildWorld(mapIdx, seed, nPlayers, opt)`, con `opt = {len, items, mobs}`.

## Unidades y medidas

Las unidades son metros. La `y` crece hacia abajo (la gravedad es `+G`).

| Medida | Valor |
|---|---|
| Ancho de pista `W` | 12 m |
| Radio de canica `R` | 0,28 m (diámetro 0,56 m) |
| Largo `world.len` | 50, 100, 200 o 500 m (`LENS`) |
| Banda de partición `BAND` | 2 m |

Alturas clave del mundo, de arriba abajo:

| Campo | Qué es |
|---|---|
| `startH` | Compuerta de salida: `max(2,2 ; filas × 0,64 + 0,9)` |
| `y0` | Inicio de la pista medida: `startH + 0,6` |
| `y0 + 0,8` | Empieza el primer tramo |
| `yF − 3,5` | Termina el último tramo (los últimos 3,5 m quedan libres) |
| `yF` | Meta: `y0 + len` |
| `floorY` | Suelo donde se apilan las llegadas: `yF + 6` |

## Primitivas

| Primitiva | Función | Qué es |
|---|---|---|
| Segmento | `seg(ax,ay,bx,by,grosor,rebote,extra)` | Cápsula fija. Extras: `gate` (compuerta), `kick` (lanzador con velocidad mínima de salida) |
| Clavo | `peg(x,y,radio,rebote,extra)` | Círculo fijo. Extras: `bumper`, `hub` (eje decorativo), `boss` |
| Cuerpo | `body({cx,cy,ax,fx,px,ang0,w,A,f,ph})` | Marco móvil: oscila en x (`ax`,`fx`,`px`), gira (`w`) o se balancea (`A`,`f`,`ph`) |
| Segmento / clavo móvil | `kseg(cuerpo,…)`, `kpeg(cuerpo,…)` | Piezas en coordenadas del cuerpo; su velocidad de superficie entra en el rebote |
| Zona | `zone({k,…})` | Área no sólida (ver [03](03-fisica-y-reglas.md)) |
| Criatura | `mob(kind,{…})` | Ver [04](04-criaturas-y-jefes.md) |

`w.deco` (salidas de portal) y `w.labels` (iconos de los carriles) solo se dibujan.

**Partición espacial.** Al final de `buildWorld` cada segmento, clavo, zona y criatura se reparte en bandas horizontales de 2 m (las piezas móviles, por su radio de barrido). La física solo mira la banda de la canica. Por eso toda geometría debe crearse con los ayudantes **antes** de ese reparto: lo que se añada después es invisible para las colisiones.

## Salida

- Las canicas forman un bloque compacto y centrado: `cols = min(17, max(3, ceil(√(n × 2,5))))`, filas completas abajo y la incompleta arriba, también centrada. Separación 0,64 m.
- El puesto de cada canica dentro del bloque se baraja con el generador de la carrera.
- Una jaula (suelo y dos paredes laterales, `world.gates`) las contiene; todas las compuertas se abren a la vez al acabar la cuenta atrás.

## Simetría

El trazado es simétrico respecto al centro de la pista, para que salir por un lado no dé ventaja:

- Las filas de clavos salen de `rowX(separación, fila, margen)`: centradas, con las filas impares intercaladas (un clavo menos).
- Bumpers, lanzadores, turbos, chorros y parches de algas se colocan en parejas espejo o en el centro.
- Las piezas que no pueden ser simétricas (zigzag, embudo descentrado, plataformas) eligen su lado al azar, así que se compensan entre carreras. `tools/equidad.mjs` lo comprueba.

## Catálogo de tramos

Cada tipo es una función en `gen` que recibe `(y, h)` y devuelve la altura usada. `SECT_LEN` da el rango de altura pedido.

| Tipo | Alto (m) | Qué pone | Parámetros principales |
|---|---|---|---|
| `pegs` | 4–7 | Rejilla de clavos tipo plinko, deflectores en las paredes | Separación 1,15–1,55; con separación ≥ 1,3, un 9 % de los clavos son bumpers |
| `bumpers` | 4–6,5 | Bumpers grandes en espejo, lanzadores laterales | Radio 0,35–0,62; separación mínima 0,95; lanzadores en el 80 % |
| `zigzag` | 9,2–13 | Rampas alternas de pared a pared | Pendiente 0,27–0,37; hueco 1,9–2,4; 1,9 m libres bajo cada punta; cuña en la esquina |
| `funnel` | 3,6–5,5 | Embudo, a veces con aspa debajo | Boca 1,6–2,2 m + hasta 1,2 según jugadores; centro ±2 m |
| `spinners` | 5,8–10 | Filas de aspas giratorias | 1–3 por fila; un 40 % en cruz; giro 1,3–2,8 rad/s |
| `sliders` | 4,2–7 | Plataformas inclinadas que van y vienen | Largo 2,2–3,4; una cada 2,1 m |
| `pendulums` | 4,2–8 | Péndulos con martillo | 2 por fila (en contrafase) o 3 (en fase); martillo de radio 0,4 |
| `boost` | 3,6–5,2 | Autopistas turbo entre clavos | 2–3 franjas de 1,3–1,8 m |
| `lanes` | 5–7 | Carriles de la suerte separados por muros | 3–4 carriles: turbo ⚡, clavos 🐢, torniquetes 🌀, bumpers 💥 |
| `portals` | 7–9,5 | Portales arriba que saltan a la salida de abajo; campo lento en medio | 1–2 entradas de radio 0,62 |
| `currents` | 4,9–7,3 | Franjas que empujan al centro o a las paredes, con dos filas de clavos | Franja de 1,6 m cada 2,3 m; empuje 9 |
| `jets` | 4–6 | Chorros intermitentes hacia arriba, clavos en los pasillos | 2–3 columnas de 1,3 m; ciclo 2,8–3,6 s, activos el 45 % |
| `kelp` | 4–6 | Parches que frenan (algas o telarañas), clavos en los pasillos | 2–3 parches de 1,6–2,2 m |
| `cavern` | 6,5–10 | Colmillos desde las paredes que juntan al pelotón y roca central que lo parte | Boca 2,5–3,3; pendiente 0,30–0,42; pasos de ≥ 1,4 m |
| `flippers` | 4,6–8,6 | Compuertas batientes en espejo con bumper central | Largo 3,7–4,2; ángulo 0,55 ± 0,3 rad |

Ritmo medido de cada tramo: ver [07-pruebas-y-herramientas](07-pruebas-y-herramientas.md).

## Mapas

Cada entrada de `MAPS` tiene nombre, icono, colores (`bg`, `seg`, `kin`, `peg`, `acc`, opcional `slow`), partículas de ambiente (`amb`), pesos de tramos (`weights`) y fauna (`mobs`, `bosses`).

| # | Mapa | Tramos (peso) | Criaturas | Jefes |
|---|---|---|---|---|
| 0 | 📍 Cascada de Clavos | pegs 4 · bumpers 2 · zigzag 1,6 · funnel 1,4 · boost 1,2 · lanes 1 · currents 1 | ovni, hada, duende | dragón, ogro |
| 1 | ⛰️ Zigzag Andino | zigzag 3,2 · cavern 1,6 · sliders 1,6 · funnel 1,5 · lanes 1,5 · pegs 1,2 · boost 1,2 | cóndor, duende, hada | ogro, gólem |
| 2 | 🌀 Molinos de Viento | spinners 4 · pendulums 2 · zigzag 2 · currents 1,6 · pegs 1 · funnel 1 · portals 1 | ovni, hada, murciélago | dragón, ogro |
| 3 | 🌋 Caos Volcánico | zigzag 2,5 · sliders 2 · spinners 2 · pendulums 2 · bumpers 2 · jets 1,6 · boost 1,4 · pegs 1 · funnel 1 · portals 1 | duende, murciélago, gema | dragón, gólem |
| 4 | 🕹️ Arcade Neón | bumpers 3,5 · lanes 2,2 · flippers 1,8 · pegs 1,6 · spinners 1,5 · boost 1,4 · funnel 1 · zigzag 1 | ovni, hada, duende | dragón, ogro |
| 5 | 🌌 Portal Cósmico | portals 3 · zigzag 2 · pendulums 1,5 · sliders 1,5 · spinners 1,2 · bumpers 1,2 · boost 1 · pegs 1 | ovni, gema, hada | dragón, ogro |
| 6 | 🌊 Arrecife Abisal | currents 3 · kelp 2 · jets 1,8 · pegs 1,5 · bumpers 1,2 · sliders 1,2 · spinners 1 · funnel 1 · portals 0,5 | delfín, pez globo, ballena | kraken, tiburón |
| 7 | 🦇 Caverna de Cristal | cavern 3,2 · flippers 1,8 · bumpers 1,5 · kelp 1,4 · jets 1,2 · zigzag 1,2 · pendulums 1,2 · funnel 1 | murciélago, araña, gema | gólem, escorpión |

## Composición de la pista

Mientras quede sitio (más de 3,5 m hasta el final):

1. **¿Toca jefe?** Hay `max(1, round(len / 100))` jefes. El número *i* aparece cuando el cursor pasa de `y0 + len × (i + 0,55) / nJefes`. Su arena ocupa 6 m. Si quedan menos de 7 m, se omite.
2. **Elegir tramo** por sorteo ponderado entre los que caben, con tres filtros:
   - no repetir ninguno de los dos últimos tipos;
   - no encadenar dos tramos lentos (`SLOW_T`: zigzag, sliders, kelp, cavern);
   - no poner un embudo en los dos primeros metros.
3. **Hueco después del tramo**, según un sorteo:
   - 42 %: fila de 2–4 cajas sorpresa (hueco de 1,5 m);
   - 28 %: una criatura errante del mapa (arena de 3 m), si quedan más de 7 m;
   - resto: hueco vacío de 0,6–1,1 m.

Con cajas o criaturas desactivadas, el hueco existe igual pero queda vacío.

`w.sections` guarda cada bloque (`{t, y, h}`, incluidos `'mob'` y `'boss'`); las herramientas lo usan para atribuir tiempos y atascos a cada tipo.

## Límites de tiempo

| Campo | Fórmula | 50 m | 500 m |
|---|---|---|---|
| `world.closeAfter` (cierre tras el primer llegado) | `30 + len × 0,3` s | 45 s | 180 s |
| `world.maxT` (tope absoluto) | `120 + len × 5` s | 370 s | 2620 s |

## Reglas de espacio

Son obligatorias para cualquier obstáculo nuevo. El porqué de cada una está en [08-investigacion-y-lecciones](08-investigacion-y-lecciones.md).

| Regla | Medida |
|---|---|
| Hueco mínimo entre dos sólidos (o sólido y pared) | Más de 0,56 m; la auditoría exige 0,58 |
| Paso por donde circula el pelotón (bajo una punta de rampa, entre techo y cuña) | ≥ 1,4 m; lo ideal, 1,9 m |
| Donde un chorro de canicas cae junto a una pared | Poner una cuña empinada en la esquina |
| Clavo en el eje central dentro de una corriente convergente | Prohibido |
| Recorrido de una criatura (y el rayo del ovni) | Dentro de su propio hueco |
| Geometría del tramo | Dentro de `[y, y + alto devuelto]` |
