# 9. Guía para ampliar

Recetas para los cambios más habituales. Todas terminan igual: pasar la [lista de comprobación](#lista-de-comprobación).

## Añadir un mapa

1. Añade una entrada a `MAPS` con:
   - `name`, `icon`, `desc`;
   - colores: `bg` (dos tonos de fondo), `seg` (rampas y muros), `kin` (piezas móviles), `peg` (clavos), `acc` (bumpers, lanzadores, chorros) y, si usa `kelp`, `slow`;
   - `amb`: partículas de ambiente (`kind`: `dot`, `ring` o `streak`; velocidad `vx`, `vy`; `tw: 1` para que parpadeen);
   - `weights`: tipos de tramo y su peso;
   - `mobs` (tres criaturas errantes) y `bosses` (dos jefes), con claves de `CR`.
2. No hay que tocar nada más: el selector de mapas y el torneo leen `MAPS`.
3. Si el torneo debe admitir más mapas, añade un botón `data-r` en la pantalla de inicio.
4. Ejecuta `tools/sim.mjs` y compara el ritmo con los demás (objetivo: 0,24–0,32 s/m).

Consejos de pesos: un tipo dominante (peso 3–4) da identidad; cuatro o cinco secundarios (1–2) dan variedad. No abuses de los tipos lentos (`zigzag`, `sliders`, `kelp`, `cavern`): no pueden ir seguidos y el sorteo necesita alternativas.

## Añadir un tipo de tramo

1. Escribe la función en `gen`, dentro de `buildWorld`: recibe `(y, h)` y devuelve la altura que ocupó.
   - Crea la geometría solo con `seg`, `peg`, `body`, `kseg`, `kpeg` y `zone`.
   - Usa el generador `r` del mapa para todo el azar.
   - Mantén la simetría: `rowX` para filas de clavos, parejas espejo para lo demás.
   - No te salgas de `[y, y + altura devuelta]`.
2. Añade su rango de altura a `SECT_LEN`.
3. Si es lento (más de ~0,6 s/m), añádelo a `SLOW_T`.
4. Dale peso en los mapas donde encaje.
5. Si usa una zona nueva, sigue la receta siguiente.
6. Mide: `tools/sim.mjs` con 24 y con 200 canicas, y `tools/atascos.mjs <tipo>` si salen patadas.

Antes de dibujar el tramo, repasa las [reglas de espacio](02-mundo-y-generacion.md#reglas-de-espacio).

## Añadir un tipo de zona

1. Créala con `zone({k: 'nombre', …})`. Si es un rectángulo, dale `x0, y0, x1, y1`; si es un círculo, `x, y, r`. El reparto en bandas distingue las dos formas por la presencia de `y0`.
2. Añade su efecto en `zonesFor`. Los rectángulos comparten la comprobación de "está dentro".
3. Añade su dibujo en el bucle de zonas de `render`.
4. Si depende del tiempo, que sea función de `simT` (como `jetOn`), nunca del reloj real.

## Añadir una criatura

**Con un comportamiento que ya existe** (`beam`, `gulp`, `turbo`, `launch`, `sting`, `sweep`, `stomp`):

1. Añade una fila a `CR`: icono `i`, tamaño `s`, `fx`, y lo que corresponda (`col` para las de turbo, `atk` y `n` para jefes, `flip: 1` si el emoji mira a la izquierda y debe voltearse, `hop: 1` si salta, `say` con el texto del aviso).
2. Añade la clave a `mobs` o `bosses` de uno o más mapas.

**Con un comportamiento nuevo:**

1. Efecto en `mobTouch` (o en `stomp` si es una onda periódica). Usa `rng` para el azar y fija los enfriamientos `c.t0` y `m.mcd`.
2. Colocación en el hueco, dentro de la composición de `buildWorld`, y su alcance vertical en el reparto en bandas.
3. Espectáculo en `evMob` y dibujo en `render`.
4. Ejecuta `tools/auditoria-criaturas.mjs` para confirmar que no se sale de su hueco.

## Añadir una caja sorpresa

1. Añade la clave a `ITEMS` (repetirla aumenta su probabilidad).
2. Añade el efecto en `applyItem`. Si necesita un objetivo que puede no existir, haz que degrade a turbo, como el rayo y el intercambio.
3. Añade aviso, sonido y partículas en `evItem`.
4. Actualiza la nota de la pantalla de inicio que enumera las cajas.

## Añadir una opción de espectáculo

1. Añade el campo a `ST` con su valor por defecto.
2. Añade el botón (`<button class="chip on" id="oNombre">`) en la tarjeta "Espectáculo".
3. Añade el par `['oNombre', 'campo']` a `OPTS` y el campo al objeto que guarda `saveOpts`.
4. Si cambia la carrera (no solo lo que se ve), pásala a `buildWorld` dentro de `opt` y asegúrate de que el generador consume los mismos valores con la opción activa o no.

## Añadir un largo de pista

Añade el valor a `LENS` y un botón `data-len` en la pantalla de inicio. Los límites de tiempo, el número de jefes y las marcas de distancia se calculan solos. Por encima de 500 m, comprueba el rendimiento con `tools/navegador.mjs D`.

## Tocar la música

Ver [06-audio-y-musica](06-audio-y-musica.md). Recuerda que no puede leer ni modificar nada de la simulación más allá de consultar posiciones para decidir el estado.

## Lista de comprobación

Antes de dar un cambio por bueno:

- [ ] `sh tools/verificar.sh` termina sin problemas ni hallazgos.
- [ ] Si tocaste generación o física: `deno run -A tools/sim.mjs` y comparar con las [cifras de referencia](07-pruebas-y-herramientas.md#cifras-de-referencia); repetir con `100 2 200`.
- [ ] Si tocaste dibujo o interfaz: `deno run -A tools/navegador.mjs F` (y el escenario que cubra tu cambio) sin errores de consola; mirar las capturas.
- [ ] Nada de `Math.random()`, `performance.now()` ni `dt` en código que afecte a la carrera.
- [ ] Ningún gancho `ev*` mueve canicas ni consume `rng`.
- [ ] Textos y comentarios en español; nombres de jugador pasados por `escapeHtml`.
- [ ] Documentación al día: el documento del tema, `CLAUDE.md` y, si cambió el generador, una línea en el [historial](10-historial-y-pendientes.md) avisando de que las semillas anteriores ya no reproducen los mismos mapas.
- [ ] Probado a mano en el navegador, con sonido.
