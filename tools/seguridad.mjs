// by Claude Opus 5.5 · 14 dic 2026 · Comprueba que el juego no cargue nada de fuera ni envíe datos.
// Uso: deno run -A tools/seguridad.mjs   (sale con error si encuentra algo)
const raiz = new URL('../', import.meta.url);
const html = await Deno.readTextFile(new URL('index.html', raiz));
const problemas = [];
const PERMITIDOS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];
for (const m of html.matchAll(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'`)<>]*/gi)) {
  const url = m[0].startsWith('//') ? 'https:' + m[0] : m[0];
  if (!PERMITIDOS.some(p => url.startsWith(p))) problemas.push(`dirección externa: ${m[0]}`);
}
const PROHIBIDO = [
  [/<script[^>]+\bsrc\s*=/i, 'script cargado desde un archivo o sitio'],
  [/<iframe\b/i, 'iframe'],
  [/\bfetch\s*\(/, 'fetch()'],
  [/\bXMLHttpRequest\b/, 'XMLHttpRequest'],
  [/\bWebSocket\b/, 'WebSocket'],
  [/\bsendBeacon\b/, 'sendBeacon'],
  [/\bEventSource\b/, 'EventSource'],
  [/\beval\s*\(/, 'eval()'],
  [/\bnew\s+Function\s*\(/, 'new Function()'],
  [/\bimport\s*\(/, 'import() dinámico'],
  [/document\.cookie/, 'cookies'],
  [/\bnew\s+Worker\s*\(/, 'Worker'],
  [/navigator\.serviceWorker/, 'service worker'],
];
for (const [re, que] of PROHIBIDO) if (re.test(html)) problemas.push(`no permitido: ${que}`);
const extra = [];
for await (const e of Deno.readDir(raiz)) if (e.isFile && /\.(js|mjs|wasm)$/i.test(e.name)) extra.push(e.name);
if (extra.length) problemas.push(`el juego es un solo archivo; sobran en la raíz: ${extra.join(', ')}`);
if (problemas.length) { console.log('PROBLEMA de seguridad:\n- ' + problemas.join('\n- ')); Deno.exit(1); }
console.log('seguridad: sin hallazgos (solo se carga la fuente Fredoka)');
