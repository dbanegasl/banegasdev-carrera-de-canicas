# Carrera de Canicas 🏁

**[▶ Juega en banegas.dev](https://banegas.dev/juegos/carrera-de-canicas/)** · Hecho por [Banegas Dev](https://www.youtube.com/@BanegasDev) y mejorado por su comunidad

Escribe nombres y cada uno se convierte en una canica que baja por una pista generada al azar, con obstáculos, cajas sorpresa, criaturas, jefes y música. Misma semilla + mismos jugadores + mismas opciones = misma carrera, así que el resultado se puede comprobar en directo.

Todo el juego es **un solo archivo**: `index.html` (CSS y JavaScript dentro, sin dependencias ni compilación).

## 🛠️ Este juego lo hacemos entre todos

Daniel sembró la idea; tú puedes hacerla crecer. Propón un mapa, una criatura o una caja sorpresa, programa tu idea y abre un pull request. **Si entra, tu nombre aparece en la página del juego** y los mejores aportes salen en los videos del canal.

1. Lee [cómo contribuir](CONTRIBUTING.md): no hace falta ser experto y puedes usar IA.
2. Elige un issue con la etiqueta [`buena-primera-contribución`](../../issues?q=is%3Aissue+is%3Aopen+label%3Abuena-primera-contribuci%C3%B3n) o propón tu idea.
3. Abre tu pull request. Daniel elige los aportes y decide cuándo sale cada versión.

Quienes ya lo mejoraron están en [comunidad.json](comunidad.json).

## Cómo jugar

1. Abre `index.html` en un navegador (doble clic, o `open index.html` en macOS).
2. Escribe los nombres (2 a 200, uno por línea), elige modo, mapa, largo de pista y opciones.
3. Pulsa **¡Empezar carrera!**

| Opción | Valores |
|---|---|
| Modo | Carrera única (mapa a elegir o aleatorio) · Torneo de 2 a 8 mapas con puntos |
| Largo de pista | 50, 100, 200 o 500 m (el ganador tarda unos 12–15 s por cada 50 m) |
| Espectáculo | Cajas sorpresa · Criaturas y jefes · Música · Cámara lenta en la meta · Sacudidas |
| Semilla | Texto libre; la misma semilla repite mapas y carrera |

Atajos en carrera: `Espacio` pausa · `C` cámara · `V` velocidad (1x, 2x, 3x, 5x, 0.5x) · `M` sonido · `N` música · `F` pantalla completa · clic en una canica o en la tabla para seguirla.

## Qué trae

- **8 mapas**: Cascada de Clavos, Zigzag Andino, Molinos de Viento, Caos Volcánico, Arcade Neón, Portal Cósmico, Arrecife Abisal y Caverna de Cristal.
- **15 tipos de tramo**: clavos, bumpers, zigzag, embudo, aspas, plataformas, péndulos, turbos, carriles de la suerte, portales, corrientes, chorros, algas/telarañas, grutas y compuertas.
- **Cajas sorpresa**: turbo, rayo al líder, bomba, fantasma, intercambio de lugar.
- **16 criaturas y jefes**, distintos según el mapa (ovni, hada, duende, cóndor, delfín, ballena, kraken, tiburón, gólem…).
- **Música generada al azar** que cambia con la carrera, cámara lenta en la meta, premios al final, ranking de torneo.

## Estructura del proyecto

```
index.html       el juego completo
AGENTS.md        guía para asistentes de IA (en inglés); CLAUDE.md solo la importa
CONTRIBUTING.md  cómo colaborar
comunidad.json   créditos de quienes han aportado
docs/            documentación del equipo (empieza por docs/README.md)
tools/           simulaciones, auditorías y pruebas de navegador (Deno)
```

## Verificar un cambio

Hace falta [Deno](https://deno.com) (no se usa Node). Las pruebas de navegador necesitan además Google Chrome.

```sh
sh tools/verificar.sh              # regresión, auditorías, equidad y determinismo (~3 min)
deno run -A tools/sim.mjs          # ritmo y atascos por mapa y por tipo de tramo
deno run -A tools/navegador.mjs F  # capturas y errores de consola en Chrome sin ventana
```

El detalle de cada herramienta y cómo leer sus cifras está en [docs/07-pruebas-y-herramientas.md](docs/07-pruebas-y-herramientas.md).

## Reglas que no se rompen

1. **Determinismo.** Lo que afecta a la carrera usa el generador con semilla, nunca `Math.random()` ni el reloj. Detalle en [docs/01-arquitectura.md](docs/01-arquitectura.md).
2. **Simulación y espectáculo separados.** La física avisa a los efectos; los efectos nunca tocan la física.
3. **Sin tapones.** Los huecos y pasos tienen medidas mínimas que salieron de las simulaciones: [docs/08-investigacion-y-lecciones.md](docs/08-investigacion-y-lecciones.md).
4. **Texto y comentarios en español**, y todo nombre de jugador que se pinte como HTML pasa por `escapeHtml`.

## Documentación

| Documento | Para qué |
|---|---|
| [docs/README.md](docs/README.md) | Índice y por dónde empezar |
| [01-arquitectura](docs/01-arquitectura.md) | Cómo está organizado el código, semillas, fases del juego |
| [02-mundo-y-generacion](docs/02-mundo-y-generacion.md) | Mapas, catálogo de tramos y reglas de composición |
| [03-fisica-y-reglas](docs/03-fisica-y-reglas.md) | Constantes, colisiones, cajas, anti-atasco, fin de carrera, puntos |
| [04-criaturas-y-jefes](docs/04-criaturas-y-jefes.md) | Tabla de criaturas y comportamientos |
| [05-render-camara-ui](docs/05-render-camara-ui.md) | Dibujo, cámara, efectos, pantallas |
| [06-audio-y-musica](docs/06-audio-y-musica.md) | Efectos de sonido y música procedural |
| [07-pruebas-y-herramientas](docs/07-pruebas-y-herramientas.md) | Uso de `tools/` y cifras de referencia |
| [08-investigacion-y-lecciones](docs/08-investigacion-y-lecciones.md) | Qué encontraron las simulaciones y por qué el diseño es como es |
| [09-guia-para-ampliar](docs/09-guia-para-ampliar.md) | Recetas: añadir un mapa, un tramo, una criatura, una caja, una opción |
| [10-historial-y-pendientes](docs/10-historial-y-pendientes.md) | Qué se hizo en cada etapa, limitaciones conocidas e ideas |

## Licencia

[MIT](LICENSE). Úsalo, modifícalo y compártelo citando a Banegas Dev y a la comunidad. Hecho con ayuda de IA: la primera versión se programó con Claude, con la dirección de Daniel.
