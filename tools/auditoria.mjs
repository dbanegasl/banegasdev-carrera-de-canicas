// Auditoría de geometría sobre 200 mundos generados (8 mapas × 25 semillas, 300 m):
// huecos menores que una canica entre clavos, segmentos y paredes; cajas/portales encima de sólidos;
// zonas o segmentos fuera de su tramo; tramos solapados; obstáculos en la recta final; filas de clavos descentradas.
// Uso: deno run -A tools/auditoria.mjs      Debe terminar en "sin hallazgos".
import {load} from './load.mjs';
const T=load();const D=0.56,W=12;const tot={};const ex={};
const add=(k,msg)=>{tot[k]=(tot[k]||0)+1;(ex[k]=ex[k]||[]).length<3&&ex[k].push(msg);};
const dps=(px,py,s)=>{const ex=s.bx-s.ax,ey=s.by-s.ay;let t=((px-s.ax)*ex+(py-s.ay)*ey)/(ex*ex+ey*ey||1);t=t<0?0:t>1?1:t;return Math.hypot(px-s.ax-ex*t,py-s.ay-ey*t);};
let worlds=0;
for(let mi=0;mi<T.MAPS.length;mi++)for(let si=0;si<25;si++){const seed='A'+si;T.buildWorld(mi,seed+'#0',12,{items:true,mobs:true,len:300});const w=T.world;worlds++;
  const secOf=y=>{for(const s of w.sections)if(y>=s.y-0.3&&y<s.y+s.h+0.3)return s.t;return '-';};
  const sp=w.pegs.filter(p=>p.kin==null), ss=w.segs.filter(s=>s.kin==null&&!s.gate&&s.ay<w.floorY-1);
  // clavo–clavo: hueco menor que una canica (bolsillo) o solapados
  for(let i=0;i<sp.length;i++)for(let j=i+1;j<sp.length;j++){const a=sp[i],b=sp[j];if(Math.abs(a.y-b.y)>2)continue;const g=Math.hypot(a.x-b.x,a.y-b.y)-a.r-b.r;if(g<D+0.02)add('clavo-clavo '+secOf(a.y),`${T.MAPS[mi].name} ${seed} (${a.x.toFixed(2)},${a.y.toFixed(2)}) hueco ${g.toFixed(2)}`);}
  // clavo–segmento (no eje de su propio cuerpo)
  for(const p of sp){if(p.hub)continue;for(const s of ss){if(Math.min(s.ay,s.by)-p.y>2||p.y-Math.max(s.ay,s.by)>2)continue;const g=dps(p.x,p.y,s)-p.r-s.t;if(g<D+0.02&&g>-p.r)add('clavo-seg '+secOf(p.y),`${T.MAPS[mi].name} ${seed} (${p.x.toFixed(2)},${p.y.toFixed(2)}) hueco ${g.toFixed(2)}`);}
    const gw=Math.min(p.x,W-p.x)-p.r;if(gw<D+0.02)add('clavo-pared '+secOf(p.y),`${T.MAPS[mi].name} ${seed} x=${p.x.toFixed(2)} hueco ${gw.toFixed(2)}`);}
  // zonas sobre sólidos
  for(const z of w.zones){if(z.y0!==undefined)continue;const zx=z.k==='mob'?z.cx:z.x,zy=z.k==='mob'?z.cy:z.y,rr=z.k==='box'?0.36:z.k==='portal'?0.62:0.6;
    for(const p of sp){if(p.boss)continue;if(Math.hypot(p.x-zx,p.y-zy)<p.r+rr)add(z.k+(z.kind||'')+' sobre clavo '+secOf(p.y),`${T.MAPS[mi].name} ${seed} y=${zy.toFixed(1)}`);}
    for(const s of ss)if(dps(zx,zy,s)<s.t+rr)add(z.k+(z.kind||'')+' sobre seg '+secOf(zy),`${T.MAPS[mi].name} ${seed} y=${zy.toFixed(1)}`);}
  for(const d of w.deco){for(const p of sp)if(Math.hypot(p.x-d.x,p.y-d.y)<p.r+d.r+0.3)add('salida portal junto a clavo',`${seed}`);}
  for(const z of w.zones)if(z.y0!==undefined){const t=secOf((z.y0+z.y1)/2);const sc=w.sections.find(q=>z.y0>=q.y-0.01&&z.y1<=q.y+q.h+0.01);if(!sc)add('zona '+z.k+' se sale de su tramo '+t,`${T.MAPS[mi].name} ${seed}`);}
  // tramos que se pisan
  for(let i=1;i<w.sections.length;i++){const a=w.sections[i-1],b=w.sections[i];if(b.y<a.y+a.h-0.01)add('tramos solapados '+a.t+'/'+b.t,`${T.MAPS[mi].name} ${seed}`);}
  // geometría estática que invade el tramo siguiente o el hueco
  for(const sg of ss){const sc=w.sections.find(q=>(sg.ay+sg.by)/2>=q.y&&(sg.ay+sg.by)/2<q.y+q.h);if(sc&&(Math.max(sg.ay,sg.by)>sc.y+sc.h+0.05||Math.min(sg.ay,sg.by)<sc.y-0.5))add('segmento fuera de su tramo '+sc.t,`${T.MAPS[mi].name} ${seed} y=${(sg.ay-w.y0).toFixed(1)}`);}
  // secciones: geometría fuera de su tramo o más allá de la recta final
  for(const p of sp)if(p.y>w.yF-3)add('clavo en recta final',`${T.MAPS[mi].name} ${seed} y=${(p.y-w.y0).toFixed(1)}`);
  for(const s of ss)if(Math.max(s.ay,s.by)>w.yF-3)add('seg en recta final',`${T.MAPS[mi].name} ${seed}`);
  // simetría de filas de clavos pequeños
  const rows={};for(const p of sp){if(p.bumper||p.hub||p.boss)continue;const t=secOf(p.y);if(!['pegs','boost','portals','currents','jets','kelp'].includes(t))continue;(rows[p.y.toFixed(3)]=rows[p.y.toFixed(3)]||[]).push(p.x);}
  for(const y in rows){const xs=rows[y];const c=xs.reduce((a,b)=>a+b,0)/xs.length;if(Math.abs(c-6)>0.02)add('fila descentrada '+secOf(+y),`${T.MAPS[mi].name} ${seed} y=${y} centro=${c.toFixed(2)}`);}
}
console.log('mundos auditados:',worlds);
if(!Object.keys(tot).length)console.log('sin hallazgos');
for(const k of Object.keys(tot).sort((a,b)=>tot[b]-tot[a]))console.log(String(tot[k]).padStart(5),k,'\n       ej:',ex[k].join(' | '));
