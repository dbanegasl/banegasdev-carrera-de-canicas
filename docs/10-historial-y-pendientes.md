# 10. Historial y pendientes

## Historial

Las etapas 1 a 4 se hicieron en noviembre de 2026, antes de que el juego tuviera repositorio. Desde diciembre de 2026 el registro de cambios es el historial de git y de los pull requests; aquí se anotan solo los cambios que alteran el generador.

> Cada etapa cambió el generador de mapas: una semilla usada en una etapa no reproduce el mismo mapa en la siguiente.

### Punto de partida

Un `index.html` con carreras de 50 m, mapas generados con semilla y física de paso fijo.

### Etapa 1: espectáculo

- Seis mapas con ambiente propio.
- Tramos nuevos: autopistas turbo, carriles de la suerte y portales.
- Cajas sorpresa (turbo, rayo, bomba, fantasma, intercambio).
- Separación entre simulación y espectáculo mediante los ganchos `ev*`; partículas, textos flotantes, sacudidas y destellos.
- Intro con vuelo de cámara, cámara lenta y foto finish en la meta, confeti, premios en los resultados.
- Tabla de posiciones animada, canicas con sprites, minimapa.
- Corregidos dos bolsillos cerrados del original (clavo dispersor del zigzag y deflector de la pared derecha) y reequilibrada la velocidad, porque las carreras duraban 6–7 s.

### Etapa 2: largo, salida y criaturas

- Largo de pista a elegir: 50, 100, 200 o 500 m; velocidad 5x; límites de tiempo proporcionales al largo.
- Salida en bloque centrado dentro de una jaula.
- Trazado simétrico: filas de clavos centradas, bumpers y turbos en espejo, cajas sin desplazamiento lateral.
- Criaturas (ovni, hada, duende) y jefes cada ~100 m (dragón, ogro).
- Vista general que sigue al líder cuando la pista no cabe en pantalla.

### Etapa 3: continuidad, música, mapas y simulaciones

- La carrera termina cuando llegan todas menos la última.
- Música procedural con cuatro estados.
- Dos mapas (Arrecife Abisal y Caverna de Cristal); torneo de hasta 8.
- Cinco tramos nuevos: corrientes, chorros, algas, grutas y compuertas.
- Tabla de criaturas `CR` con 16 entradas y fauna propia por mapa.
- Variedad en el sorteo de tramos (sin repetir los dos últimos ni encadenar dos lentos).
- Arreglos dirigidos por simulación: tapón del zigzag, cuñas de esquina, clavo central en corrientes, embudo según jugadores, más péndulos. Detalle en [08](08-investigacion-y-lecciones.md).
- HUD en una sola fila en móvil.

### Etapa 4: documentación y herramientas

- Carpeta `docs/`, `README.md` y herramientas de verificación en `tools/`.

## Decisiones tomadas

| Decisión | Motivo |
|---|---|
| Un solo archivo sin compilación | Se abre con doble clic y se comparte fácil; es la forma en que lo usa un streamer |
| Emojis para criaturas e iconos | Sin archivos de imagen. A cambio, el aspecto depende del sistema operativo |
| Música generada en vez de pistas grabadas | Sin archivos ni derechos de autor, y distinta en cada carrera |
| Las cajas parecen orbes con un regalo, no bloques con interrogación | Para no parecerse a un juego conocido |
| No se espera a la última canica | Pedido expreso: da continuidad al directo |
| Las patadas en bumpers se dejan | Son rebotes, no tapones |
| Arenas de jefe sin más obstáculos | El jefe ya es el obstáculo; además sirven de respiro |

## Limitaciones conocidas

- **La música no se ha escuchado con oído crítico.** Solo se ha medido que suena, cambia de estado y no satura.
- **Los fps se han medido en Chrome sin ventana**, no en un equipo emitiendo en directo. La combinación 500 m + 100 canicas no se ha vuelto a medir desde la etapa 2.
- **En 50 m puede no salir ninguna criatura errante**, solo el jefe: hay pocos huecos y cada uno tiene un 28 % de probabilidad.
- **Los emojis recientes no se ven en sistemas antiguos.** Se evitaron los posteriores a 2020, pero conviene probar en Windows.
- **Cambiar el generador invalida las semillas.** No hay número de versión que lo delate.
- **`navegador.mjs` tiene la ruta de Chrome de macOS** escrita a mano.
- **La vista general en pistas largas** no muestra toda la pista: se aleja y sigue al líder.

## Ideas

Ninguna está empezada. Son propuestas para discutir en el equipo.

### Para la verificación en directo

- **Versión del generador** junto a la semilla (por ejemplo `v4 · ABC12`), para saber con qué versión se puede reproducir una carrera.
- **Enlace con la configuración** (semilla, mapa, largo, opciones y jugadores en la URL) para que cualquiera repita la carrera.
- **Repetición** de los últimos segundos desde otra cámara: al ser determinista, basta con volver a simular.

### Para el contenido

- Más mapas: nieve o hielo (zonas resbaladizas), jungla, fábrica (cintas transportadoras), castillo.
- Más tramos: cintas, trampolines, ruedas con huecos, imanes, puertas que se abren por turnos.
- Paleta musical por mapa y una melodía propia para cada jefe.
- Jefes con fases o con vida, que el pelotón "derrota" al pasar.
- Tramo final especial antes de la meta, elegido para que las llegadas sean apretadas.

### Para los streamers

- Entrada de jugadores desde el chat (Twitch, YouTube).
- Modo por equipos y apuestas del público.
- Colores o aspectos de canica elegidos por cada jugador.
- Exportar resultados a CSV o imagen.

### Para el proyecto

- Hecho en diciembre de 2026: repositorio público y pruebas en cada pull request (`tools/ci.sh`).
- Si `index.html` sigue creciendo (hoy ronda las 1500 líneas), separar el código en módulos con un paso de empaquetado que siga produciendo un único archivo.
- Un escenario de `navegador.mjs` que compare capturas con una referencia para detectar cambios visuales no deseados.
- Hacer configurable la ruta de Chrome en `navegador.mjs`.
