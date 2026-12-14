#!/bin/sh
# Verificación completa antes de dar por bueno un cambio (≈3 min). Requiere Deno.
# Uso: sh tools/verificar.sh
cd "$(dirname "$0")/.." || exit 1
echo "== 0/4 Seguridad";                                deno run -A tools/seguridad.mjs || exit 1
echo "== 1/4 Regresión (termina, sin NaN, determinista)"; deno run -A tools/regresion.mjs | grep -E "PROBLEMA|trazado|problemas" 
echo "== 2/4 Auditoría de geometría";                    deno run -A tools/auditoria.mjs | tail -3
echo "== 3/4 Auditoría de criaturas";                    deno run -A tools/auditoria-criaturas.mjs | tail -3
echo "== 4/4 Equidad y determinismo";                    deno run -A tools/equidad.mjs
echo "Opcional: deno run -A tools/sim.mjs  (ritmo por mapa y tramo) · deno run -A tools/navegador.mjs F  (capturas y errores de consola)"
