#!/bin/sh
# by Claude Opus 5.5 · 14 dic 2026 · Lo mismo que verificar.sh, pero falla si algo sale mal. Lo usa GitHub en cada pull request.
cd "$(dirname "$0")/.." || exit 1
fallo=0
revisa() { # nombre, comando, patrón que debe aparecer
  echo "== $1"; salida=$(sh -c "$2" 2>&1); echo "$salida" | tail -4
  echo "$salida" | grep -Eq "$3" || { echo "FALLA: $1"; fallo=1; }
}
deno run -A tools/seguridad.mjs || fallo=1
revisa "Regresión"            "deno run -A tools/regresion.mjs"           "problemas: 0 "
revisa "Geometría"            "deno run -A tools/auditoria.mjs"           "sin hallazgos"
revisa "Criaturas"            "deno run -A tools/auditoria-criaturas.mjs" "sin hallazgos"
revisa "Equidad y determinismo" "deno run -A tools/equidad.mjs"           "repeticiones idénticas: ([0-9]+)/\\1"
deno eval 'JSON.parse(Deno.readTextFileSync("comunidad.json")); console.log("comunidad.json válido")' || fallo=1
exit $fallo
