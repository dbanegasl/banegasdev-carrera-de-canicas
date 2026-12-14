# 6. Audio y música

Todo el sonido se sintetiza con WebAudio; no hay archivos de audio. Nada de esto afecta al resultado: usa `Math.random()` y el reloj de audio, y la simulación nunca lo lee.

## Cadena de audio

```
efectos (tone, noise) ─────────────────────────────┐
música: notas ─▶ MUS.f (pasa-bajos) ─▶ MUS.g ──────┼─▶ master ─▶ compresor ─▶ salida
música: batería ─────────────────────▶ MUS.g ──────┘
```

`initAudio()` crea el contexto al pulsar "Empezar" (los navegadores exigen un gesto del usuario).

## Efectos de sonido

Dos ladrillos:

- `tone(frecuencia, duración, onda, volumen, retraso, deslizamiento)`: un oscilador con envolvente.
- `noise(duración, volumen, f0, f1, Q, retraso)`: ruido filtrado con barrido de frecuencia.

Cada evento tiene su función `sfx*` (bumper, clavo, choque, turbo, portal, caja, bomba, rayo, intercambio, fantasma, ovni, hada, duende, fuego, pisotón, jefe, aguijón, cámara lenta). Las que pueden sonar muchas veces por segundo se limitan con `lim(clave, ms)`.

Los efectos ligados a un punto de la pista solo suenan si ese punto está en pantalla.

## Música

Un secuenciador por pasos de estilo consola retro. Cada carrera estrena canción (`newSong()` en `startRound`).

### Qué se sortea en cada canción

| Elemento | Opciones |
|---|---|
| Tonalidad | 5 posibles |
| Tempo base | 96–113 pulsos por minuto |
| Progresión de acordes (4 compases) | 5 en modo mayor, 3 en modo menor para los jefes |
| Melodía | Dos motivos de 16 pasos sobre la escala pentatónica, en forma A-A-B-A; el motivo B se renueva cada 8 compases |
| Arpegio, patrón de bajo, timbre de la voz principal | 4, 3 y 2 opciones |

La melodía usa la escala pentatónica porque cualquier secuencia al azar sobre ella suena bien con los acordes.

### Estados

`musicTick()` decide el estado en cada fotograma:

| Estado | Cuándo | Cómo suena |
|---|---|---|
| Suave | Intro, cuenta atrás, primeros 1,5 s y resultados | Tempo × 0,86; bajo, arpegio en onda senoidal, melodía a negras, filtro cerrado (1500 Hz) |
| Carrera | Corriendo | Tempo × 1,08; banda completa con bombo, caja y platillo; filtro a 3600 Hz |
| Jefe | El líder está entre 9 m antes y 3 m después de un jefe | Tres semitonos arriba, modo menor, melodía una octava más aguda, platillo continuo, tempo × 1,15, filtro a 5200 Hz |
| Recta final | Al líder le queda menos del 15 % (mínimo 10 m), o ya llegó alguien | Tempo × 1,4, bajo a corcheas, bombo extra |

El tempo se acerca al objetivo poco a poco, así que los cambios no son bruscos.

### Planificación

`musicTick` se llama desde `frame()` y agenda en el reloj de audio las notas de los próximos 0,18 s (`musicStep`). Si la pestaña pasa a segundo plano, deja de agendar y la música calla sola; al volver, se reengancha.

La música se silencia con la pausa, con el sonido general apagado (`M`) o con su propio interruptor (`N`, botón 🎹, opción en el inicio: `ST.music`).

### Voces por paso

| Voz | Onda | Nota |
|---|---|---|
| Bajo | Triangular | Fundamental del acorde |
| Arpegio | Cuadrada (carrera) o senoidal (suave) | Fundamental, quinta, octava y tercera |
| Melodía | Cuadrada o diente de sierra (carrera), triangular (suave) | Grado de la pentatónica |
| Batería | Senoidal con caída de tono (bombo), ruido filtrado (caja y platillo) | — |

## Qué está comprobado y qué no

- Comprobado en Chrome sin ventana con un `AnalyserNode`: suena en todos los estados, el pico está entre 0,10 y 0,23 (sin saturar), el tempo pasa de ~89 a ~141, y el interruptor la apaga y enciende.
- **No comprobado**: cómo suena de verdad. Nadie la ha escuchado todavía con oído crítico; el equilibrio de volúmenes entre música y efectos es una estimación.

## Ideas de ajuste

Los volúmenes están en `musicStep` (último argumento de `mnote`) y en `mdrum`; el volumen global de la música es el `0.55` de `musicTick`. Para dar personalidad a cada mapa se podría añadir a `MAPS` una paleta musical (escala, timbres, tempo) y leerla en `newSong`.
