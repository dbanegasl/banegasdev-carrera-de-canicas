# 4. Criaturas y jefes

Se activan con la opción "👾 Criaturas y jefes" (`ST.mobs`). Cada mapa tiene su fauna (`mobs` y `bosses` en `MAPS`).

## La tabla `CR`

Cada criatura es una fila: icono (`i`), tamaño de dibujo (`s`), comportamiento (`fx`), y según el caso color (`col`), ataque (`atk`), `hop` (salta), `flip` (el emoji se voltea según la dirección), nombre de jefe (`n`) y el texto del aviso (`say`).

| Clave | Icono | `fx` | Qué hace | Mapas |
|---|---|---|---|---|
| `ufo` | 🛸 | `beam` | Abduce a quien pase por su rayo y lo suelta 4–7 m más adelante | Cascada, Molinos, Arcade, Cósmico |
| `condor` | 🦅 | `gulp` | Se lleva la canica y la suelta 4–7 m más adelante | Andino |
| `whale` | 🐳 | `gulp` | Se la traga y la escupe 4–7 m más adelante | Arrecife |
| `fairy` | 🧚 | `turbo` | Da 2 s de turbo y quita el aturdimiento | Cascada, Andino, Molinos, Arcade, Cósmico |
| `dolphin` | 🐬 | `turbo` | Ídem | Arrecife |
| `gem` | 💎 | `turbo` | Ídem | Volcán, Cósmico, Caverna |
| `goblin` | 👺 | `launch` | Manda la canica hacia arriba (7–9,5 m/s) y de lado; se mueve a saltos | Cascada, Andino, Volcán, Arcade |
| `bat` | 🦇 | `launch` | Ídem, volando | Molinos, Volcán, Caverna |
| `puffer` | 🐡 | `sting` | Aturde 1,1 s y aparta | Arrecife |
| `spider` | 🕷️ | `sting` | Ídem; cuelga de un hilo | Caverna |
| `dragon` | 🐉 | `sweep` + `fire` | Jefe. Fuego al frente: aturde 1,1 s y empuja | Cascada, Molinos, Volcán, Arcade, Cósmico |
| `shark` | 🦈 | `sweep` + `bite` | Jefe. Mordisco: manda hacia arriba (6–8 m/s) | Arrecife |
| `scorpion` | 🦂 | `sweep` + `venom` | Jefe. Aguijón: aturde 1,5 s | Caverna |
| `ogre` | 👹 | `stomp` | Jefe. Pisotón que empuja en 3,4 m a la redonda | Cascada, Andino, Molinos, Arcade, Cósmico |
| `golem` | 🗿 | `stomp` | Jefe. Ídem | Andino, Volcán, Caverna |
| `kraken` | 🦑 | `stomp` + `ink` | Jefe. Tinta que aturde 1 s y frena; tentáculo giratorio sólido | Arrecife |

## Movimiento

La posición es función pura del tiempo de simulación (`updateMob`): no hay estado que pueda desincronizarse.

```
x = cx + ax · sin(f·t + p)
y = cy + ay · sin(2·(f·t + p))          (ocho tumbado)
y = cy − |sin(3·(f·t + p))| · ay        (si salta: hop)
```

`dir` (hacia dónde mira) es el signo de la velocidad en x.

## Criaturas errantes

Viven en un hueco de 3 m entre tramos. Su colocación depende del comportamiento:

| `fx` | Altura en el hueco | Vaivén vertical | Radio de contacto |
|---|---|---|---|
| `beam` | 0,9 m | 0,1 m | Rayo: ±0,75 m de ancho, hasta 1,7 m por debajo |
| `gulp` | 1,5 m | 0,4 m | 0,65 m |
| `launch` con `hop` | 2,3 m (salta hacia arriba hasta 1,2 m) | — | 0,5 m |
| `turbo` | 1,5 m | 0,8 m | 0,45 m |
| `launch`, `sting` | 1,5 m | 0,8 m | 0,5 m |

El recorrido horizontal es de ±(3,15 a 4,5) m alrededor del centro.

**Enfriamientos.** Tras afectar a una canica, la criatura espera (`c.t0`: 0,5–1,5 s según el efecto) y la canica queda inmune a todas las criaturas durante 1,8–2,5 s (`m.mcd`). Así nadie queda atrapado en un bucle.

**Salto hacia delante (`warp`).** Lleva la canica a una `x` al azar y 4–7 m más abajo (nunca más allá de 1,5 m antes de la meta), con velocidad pequeña y 0,35 s de fantasma para que no aparezca incrustada en un obstáculo.

## Jefes

Hay uno cada ~100 m, en una arena de 6 m sin otros obstáculos. Al acercarse el líder a menos de 8 m aparece el cartel "¡JEFE!" y la música cambia.

### De barrido (`sweep`): dragón, tiburón, escorpión

- Cuerpo sólido de radio 0,7 m que cruza la pista de lado a lado (±4,3 m, 0,45–0,7 rad/s). Empuja a las canicas como cualquier pieza móvil.
- Ataca hacia donde mira cuando `fireOn` es cierto: `sin(1,6·t + p) > 0,15`, es decir, unos 1,8 s de cada 3,9.
- Alcance al frente: fuego 0,6–4,2 m; mordisco y aguijón 0,6–2,6 m. En vertical, ±0,6 m.

### Fijos (`stomp`): ogro, gólem, kraken

- Bumper sólido de radio 0,85 m en el centro.
- Onda cada 2,8 s (kraken: 3,4 s), la primera a los 4,5 s de simulación, con radio 3,4 m. Un anillo en pantalla avisa cuánto falta.
- Pisotón: empuje radial de hasta 9 m/s y 2 m/s hacia arriba. Tinta: aturde 1 s y deja la velocidad al 30 %.
- El kraken añade un tentáculo giratorio de 4,9 m de punta a punta (0,9 rad/s).

## Cómo se aplica el efecto

`zonesFor` llama a `mobTouch(m, c)` para las criaturas de la banda de la canica, solo en carrera y si la canica no está inmune. Los jefes fijos no pasan por ahí: su onda la dispara `step` cuando `simT` alcanza `c.next`.

Los efectos que necesitan azar (dónde suelta el ovni, con qué fuerza lanza el duende) usan el generador de la carrera.

## Espectáculo

`evMob(m, c, ox, oy)` y `evStomp(c, n)` ponen partículas, texto flotante, sonido, sacudida y el aviso con el texto `say` de la tabla. En `render` se dibujan el rayo, las auras, el fuego, las fauces, el veneno y el anillo de aviso; el emoji va encima, en el pase de pantalla.

## Añadir una criatura

Lo normal es una fila nueva en `CR` y su nombre en `mobs` o `bosses` de algún mapa. Solo hace falta más código si el comportamiento es nuevo. Pasos completos en [09-guia-para-ampliar](09-guia-para-ampliar.md).

> Los emojis dependen del sistema operativo. Evita los añadidos después de 2020 (por ejemplo 🪼 o 🧌), que no se ven en equipos antiguos.
