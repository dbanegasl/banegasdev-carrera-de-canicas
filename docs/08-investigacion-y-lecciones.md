# 8. Investigación y lecciones

Qué se encontró simulando miles de carreras, qué se cambió y qué reglas de diseño salieron de ahí. Cada hallazgo indica síntoma, causa y arreglo, para que quien toque esa zona sepa por qué está como está.

## Método

1. `tools/sim.mjs` mide el ritmo (s/m) y las patadas anti-atasco por tipo de tramo. Un tramo muy lento o con muchas patadas es sospechoso.
2. `tools/atascos.mjs` dice en qué `x` y a qué altura del tramo caen las patadas y qué había cerca.
3. `tools/traza.mjs` reproduce una patada concreta: posición de la canica en los 4 s anteriores, segmentos y canicas vecinas.
4. Se corrige la geometría y se repite `sim.mjs` para comparar.

Mirar la traza es lo que distingue un tapón de un falso positivo. Sin ella, los dos primeros hallazgos de abajo parecían el mismo problema.

## Hallazgos de geometría

### Tapón bajo la punta de las rampas del zigzag

- **Síntoma.** El zigzag iba a 1,23 s/m, cinco veces más lento que la media, con 16 patadas por cada 100 pasadas. El Zigzag Andino de 500 m tardaba 308 s frente a unos 170 del resto.
- **Causa.** Entre la punta de una rampa y la rampa siguiente quedaban 1,25 m, que descontando grosores son 1,03 m: cabe una capa de canicas (0,56 m) pero no dos. Cuando el pelotón llega junto, las de arriba se encajan entre la punta y las de abajo, como el arco que tapona un silo.
- **Arreglo.** Paso de 1,9 m, hueco horizontal de 1,9–2,4 m y pendiente de 0,27–0,37.
- **Resultado.** 0,71 s/m y 2,2 patadas por 100 pasadas. El Andino de 500 m baja a 190 s.

**Regla:** donde circula el pelotón, el paso debe permitir al menos dos capas y media: 1,4 m como mínimo, 1,9 m si se puede.

### Canica acorralada en la esquina por el chorro que cae

- **Síntoma.** Tras el arreglo anterior seguían cayendo patadas pegadas a la pared, al inicio de cada rampa.
- **Causa.** Las canicas que caen de la rampa de arriba llegan con velocidad hacia la pared y empujan una y otra vez a la que está en la esquina, que nunca consigue rodar hacia abajo.
- **Arreglo.** Una cuña empinada en la esquina (de la pared a la rampa), que devuelve con fuerza a quien llega. Se aplica en zigzag y gruta, a partir de la segunda rampa.

**Regla:** donde un chorro de canicas aterriza junto a una pared, la esquina necesita una cuña.

### La gruta nació con los dos problemas anteriores

- **Síntoma.** En su primera versión: 0,90 s/m y 15 patadas por 100 pasadas.
- **Causa.** Pasos de una sola capa entre el techo central y los colmillos, y contraflujo: las canicas salen despedidas hacia la pared y vuelven hacia el centro por debajo de las que caen.
- **Arreglo.** Pasos de 1,4 m y más, boca central de 2,5–3,3 m, techo más corto y cuñas de esquina.
- **Resultado.** 0,61 s/m y 4,4 patadas.

### Canica en equilibrio sobre el clavo central

- **Síntoma.** En las corrientes, patadas siempre en `x ≈ 6`, con la canica sola y quieta sobre un clavo.
- **Causa.** Una corriente que empuja hacia el centro desde ambos lados deja a la canica en equilibrio estable encima de un clavo situado justo en el eje.
- **Arreglo.** Dentro de una franja convergente (y en la fila de clavos de su borde inferior) las filas tienen un número par de clavos, así que no hay ninguno en el centro.
- **Resultado.** De 4,1 a menos de 2 patadas por 100 pasadas.

**Regla:** nunca un clavo en el eje dentro de una corriente convergente.

### El embudo no escala con 200 canicas

- **Síntoma.** Con 200 canicas: 0,95 s/m y 11 patadas por 100 pasadas en el embudo (con 24 canicas iba bien).
- **Arreglo.** La boca crece con el número de jugadores: `1,6–2,2 m + min(1,2 ; jugadores / 160)`.
- **Resultado.** 0,48 s/m y 0,9 patadas.

**Regla:** probar siempre los estrechamientos con 200 canicas, no solo con 24.

### Bolsillos cerrados de las primeras versiones

- En el zigzag original había un clavo "dispersor" bajo la caída de cada rampa que formaba un bolsillo cerrado: se quitó (las patadas en zigzag bajaron de 7,2 a 1,5 por 100 canicas·segundo en aquella medición).
- En los clavos, el deflector de la pared derecha quedaba a menos de una canica del último clavo de la fila: se arregló al centrar las filas.
- Un carril en zigzag dentro de `lanes` hacía cola en las esquinas: se sustituyó por el carril de torniquetes.

**Regla:** todo hueco entre sólidos debe superar 0,56 m. `tools/auditoria.mjs` lo comprueba con margen (0,58).

### El rayo del ovni invadía el tramo de abajo

- **Síntoma.** La auditoría de recorridos encontraba el rayo metido hasta 0,5 m dentro de aspas, clavos y péndulos del tramo siguiente.
- **Arreglo.** Rayo de 1,7 m (antes 2,4) y ovni a 0,9 m del inicio de su hueco de 3 m.

**Regla:** una criatura, con todo lo que dibuja y todo su alcance, vive dentro de su hueco.

## Hallazgos de ritmo y equilibrio

| Observación | Decisión |
|---|---|
| Las primeras carreras de 50 m se ganaban en 6–7 s | Se bajó el tope con turbo (12,5 → 11 m/s), el empuje (9 → 7), la duración del turbo (2,2 → 1,8 s) y del fantasma (1,3 → 0,9 s), y la aceleración de las autopistas (11 → 8) |
| El Arrecife salió demasiado rápido (0,23 s/m) | Dos filas de clavos por franja de corriente, corrientes más fuertes (7 → 9), algas más densas (3,2 → 4,5) y plataformas añadidas al mapa |
| Los péndulos casi no estorbaban (0,16 s/m, casi caída libre) | 2 o 3 por fila en vez de 1 o 2. Los de 3 van en fase y los de 2 en contrafase, para que nunca se acerquen entre sí hasta pellizcar |
| Dos tramos lentos seguidos alargaban y aburrían | El sorteo no encadena tramos de `SLOW_T` ni repite los dos últimos tipos |
| Las arenas de jefes y criaturas son las zonas más rápidas (0,17–0,19 s/m) | Se dejó así: funcionan como respiro entre tramos y el jefe ya aporta el sobresalto |

Tras los ajustes, todos los mapas quedan entre 0,24 y 0,32 s/m y con unos 26–36 cambios de líder por carrera de 100 m.

## Falsos positivos que conviene conocer

- **Patadas en los bumpers** (14 por cada 100 pasadas). No son tapones: el bumper impone 5,5 m/s de salida, a veces hacia arriba, y la canica tarda más de 3 s en superar su marca. Se decidió no tocarlo.
- **La primera auditoría de criaturas** comparaba rangos de altura, sin mirar la `x` ni el tiempo, y daba cientos de avisos falsos. Se sustituyó por `auditoria-criaturas.mjs`, que recorre la trayectoria real.

## Equidad

- Salir por la izquierda o por la derecha no da ventaja: puesto medio 12,51 frente a 12,49 en 480 carreras de 24 canicas. Con solo 96 carreras la diferencia parecía de 0,76 puestos: hace falta una muestra grande antes de sacar conclusiones.
- Salir en la fila de abajo sí ayuda algo (11,73 frente a 13,36). Es asumible porque el puesto en la parrilla se sortea con la semilla.

## Reglas de diseño resumidas

1. Huecos entre sólidos de más de 0,56 m.
2. Pasos para el pelotón de 1,4 m o más; lo ideal, 1,9 m.
3. Cuña en las esquinas donde aterriza un chorro.
4. Ningún clavo central en corrientes convergentes.
5. Estrechamientos que crecen con el número de jugadores.
6. Piezas móviles vecinas que nunca se acerquen entre sí a menos de una canica.
7. Todo simétrico o en parejas espejo; lo asimétrico elige lado al azar.
8. Cada criatura dentro de su hueco.
9. Ritmo objetivo de un mapa: 0,24–0,32 s/m. De un tramo: por debajo de ~0,8 s/m.
10. Toda la geometría creada con los ayudantes y antes del reparto en bandas.

## Lecciones de proceso

- Un tramo nuevo se da por bueno después de pasar `sim.mjs` con 24 y con 200 canicas, no después de verlo funcionar una vez.
- Las herramientas de prueba también fallan: un cuelgue de 10 minutos resultó ser una variable redeclarada en el script de navegador, no un fallo del juego. Conviene poner siempre un límite de tiempo y detección de página congelada (ya incluidos en `navegador.mjs`).
- Cambiar el generador invalida las semillas anteriores. Hay que avisarlo en cada versión.
