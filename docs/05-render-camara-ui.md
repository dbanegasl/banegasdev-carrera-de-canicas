# 5. Render, cámara e interfaz

Nada de este documento afecta al resultado de la carrera.

## Canvas

- `#cv`: canvas 2D principal. `view.S` son los píxeles por metro; la densidad de píxeles se limita a 2.
- `#fxc`: segundo canvas, encima de todo, solo para el confeti de la pantalla de resultados.

`render()` dibuja en este orden: fondo y partículas de ambiente del mapa → pista y marcas de distancia → zonas (turbos, corrientes, algas, chorros, portales, cajas) → obstáculos → criaturas (rayos, auras, ataques) → estelas → canicas → partículas → y, ya en coordenadas de pantalla, emojis, nombres, textos flotantes y minimapa.

### Decisiones de rendimiento

Están pensadas para 200 canicas a 60 fps:

- Cada canica se dibuja desde un sprite pre-renderizado por color (`sprite(hue)`), más un remolino que gira.
- Los obstáculos son dos trazos (halo y núcleo). No se usa `shadowBlur`.
- Solo se dibujan las bandas visibles (`vS`, `vP` se rellenan por fotograma).
- Las partículas tienen tope (unas 450–500) y los efectos se omiten si el suceso no está en pantalla (`inView`).
- En vista general con más de 60 canicas no se dibujan estelas.

Las marcas de distancia van cada 5 m (hasta 100 m), 10 m (200 m) o 25 m (500 m).

## Efectos (`FX`)

`FX` guarda partículas en coordenadas del mundo (`sparks`, `ring`, `puff`, `confetti`), textos flotantes, rayos, sacudida (`shake`) y destello (`flash`). Los crean los ganchos `ev*` y `afterSim` (estelas de turbo, polvo de hada, fuego, burbujas de los chorros).

Las sacudidas respetan la opción `ST.shake`.

## Cámara

`cam` tiene `y`, `x`, `zoom`, `mode` y `followId`.

| Modo | Qué sigue | Cómo se activa |
|---|---|---|
| `leader` | La primera canica que aún corre | Botón de cámara o `C` |
| `pack` | La mediana del pelotón | Ídem |
| `overview` | Toda la pista si cabe; si no, vista alejada (mínimo `OV_MIN = 5` px/m) siguiendo al líder | Ídem |
| `follow` | Una canica concreta, con algo de zoom | Clic en la canica o en la tabla |
| `free` | Lo que el usuario arrastre | Arrastrar o rueda del ratón |

**Vuelo inicial.** En la fase `intro` la cámara baja de la meta a la salida en 2,6 s con la tarjeta del mapa.

**Recta final.** Si la opción de cámara lenta está activa, cuando el líder está a menos de 2,6 m de la meta el tiempo baja al 25 % y la cámara hace zoom. Si el segundo va a menos de 1,3 m, sale el cartel "¡FOTO FINISH!". Dura hasta 0,9 s después de la llegada (o 6 s como máximo).

## Elementos de pantalla (DOM)

| Elemento | Función |
|---|---|
| `#setup` | Pantalla de inicio |
| `#hud` | Mapa, cronómetro, aviso de cierre y botones (pausa, velocidad, cámara, sonido, música, pantalla completa, terminar) |
| `#prog` | Barra de progreso del líder |
| `#board` | Tabla de posiciones: una fila fija por canica (`buildBoard`) que se desliza a su puesto con una transformación CSS (`updateBoard`, cada 250 ms). Tres estados: completa, compacta, oculta |
| `#toasts` | Avisos breves (máximo 4 a la vez) |
| `#banner` | Cartel grande (ganador, jefe, foto finish) |
| `#title` | Tarjeta del mapa en la intro |
| `#cd` | Cuenta atrás |
| `#results` | Resultados de ronda y ranking final |

En pantallas de menos de 480 px el HUD va en una sola fila: se oculta el botón de pantalla completa y el de cámara muestra solo el icono. La tabla arranca compacta por debajo de 640 px.

Los avisos de eventos solo salen para canicas "importantes" (`isBig`): todas si hay 40 o menos, o las 10 primeras y la que se esté siguiendo si hay más.

## Pantalla de inicio

- **Jugadores**: de 2 a 200, separados por línea, coma o punto y coma. Cada nombre se corta a 24 caracteres; los repetidos reciben un sufijo ` (2)`, ` (3)`…
- Botones para generar N jugadores, mezclar y limpiar.
- **Modo**, **mapa**, **número de mapas** del torneo, **largo**, **opciones de espectáculo** y **semilla**.

### Lo que se guarda en el navegador

| Clave de `localStorage` | Contenido |
|---|---|
| `canicas_names` | El texto de la lista de jugadores |
| `canicas_opts` | `items`, `mobs`, `music`, `slowmo`, `shake`, `len` |

Para añadir una opción nueva, ver [09-guia-para-ampliar](09-guia-para-ampliar.md).

## Seguridad del texto

Todo nombre de jugador que se inserte con `innerHTML` pasa por `escapeHtml`. Es la única entrada libre del usuario junto con la semilla.
