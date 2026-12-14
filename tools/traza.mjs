// Traza los últimos 4 s de una canica antes de su primera patada anti-atasco dentro de un tipo de tramo,
// con los segmentos y canicas que tenía cerca. Es el paso siguiente a atascos.mjs para entender la causa.
// Uso: deno run -A tools/traza.mjs <mapa 0-7> <semilla S0..> <tramo>     ej: deno run -A tools/traza.mjs 0 S2 zigzag
import {load} from './load.mjs';
const T=load(); const mi=+Deno.args[0], seed=Deno.args[1], NP=24; let done=false, hist={}, lk=new Array(NP).fill(0), k=0;
T.race(mi,seed,NP,{len:100},w=>{ if(done)return; k++;
  for(const m of T.marbles){ if(k%48===0){(hist[m.id]=hist[m.id]||[]).push([T.raceT,m.x,m.y-w.y0,m.vx,m.vy,m.stun,m.ghost]); if(hist[m.id].length>40)hist[m.id].shift();}
    if(m.kicks>lk[m.id]){ let s=null;for(const q of w.sections)if(m.y>=q.y&&m.y<q.y+q.h){s=q;break;}
      if(s&&s.t===Deno.args[2]&&!done){done=true; console.log('patada a',m.name,'en',s.t,'sección y=',(s.y-w.y0).toFixed(2),'h=',s.h.toFixed(2),'best',(m.best-w.y0).toFixed(2));
        console.log(hist[m.id].map(h=>`t=${h[0].toFixed(1)} x=${h[1].toFixed(2)} y=${h[2].toFixed(2)} v=(${h[3].toFixed(1)},${h[4].toFixed(1)}) stun=${h[5].toFixed(1)}`).join('\n'));
        console.log('segmentos cerca:');for(const q of w.segs)if(q.kin==null&&Math.min(q.ay,q.by)<m.y+2&&Math.max(q.ay,q.by)>m.y-2.5)console.log(`  (${q.ax.toFixed(2)},${(q.ay-w.y0).toFixed(2)})→(${q.bx.toFixed(2)},${(q.by-w.y0).toFixed(2)}) t=${q.t}`);
        console.log('otras canicas cerca:',T.marbles.filter(o=>o!==m&&Math.hypot(o.x-m.x,o.y-m.y)<1.5).map(o=>`(${o.x.toFixed(2)},${(o.y-w.y0).toFixed(2)})`).join(' '));}}
    lk[m.id]=m.kicks;}});
