// Dónde ocurren las patadas anti-atasco dentro de un tipo de tramo: histograma por x y por altura relativa,
// y qué tenía cerca la canica (otras canicas, segmentos, clavos, pared). Sirve para localizar tapones y bolsillos.
// Uso: deno run -A tools/atascos.mjs zigzag,cavern,bumpers
import {load} from './load.mjs';
const T=load(); const want=(Deno.args[0]||'zigzag,cavern,bumpers').split(','), NP=24;
const H={}, ex={};
for(let mi=0;mi<T.MAPS.length;mi++)for(let si=0;si<5;si++){const lk=new Array(NP).fill(0);
  T.race(mi,'S'+si,NP,{len:100},w=>{for(const m of T.marbles){if(m.kicks===lk[m.id])continue; const up=m.kicks>lk[m.id]; lk[m.id]=m.kicks; if(!up)continue;
    let s=null;for(const q of w.sections)if(m.y>=q.y&&m.y<q.y+q.h){s=q;break;} if(!s||!want.includes(s.t))continue;
    const h=H[s.t]||(H[s.t]={x:new Array(12).fill(0),y:new Array(8).fill(0),n:0,near:{}}); h.n++; h.x[Math.min(11,Math.floor(m.x))]++; h.y[Math.min(7,Math.floor((m.y-s.y)/s.h*8))]++;
    // ¿qué tiene cerca? otras canicas, segmentos, clavos
    let nm=0;for(const o of T.marbles)if(o!==m&&!o.finished&&Math.hypot(o.x-m.x,o.y-m.y)<0.75)nm++;
    const b=w.bands[Math.floor(m.y/2)];let ns=0,np=0;const dps=(s)=>{const ex=s.bx-s.ax,ey=s.by-s.ay;let t=((m.x-s.ax)*ex+(m.y-s.ay)*ey)/(ex*ex+ey*ey||1);t=t<0?0:t>1?1:t;return Math.hypot(m.x-s.ax-ex*t,m.y-s.ay-ey*t);};
    for(const q of b.segs)if(q.active&&dps(q)<0.28+q.t+0.08)ns++; for(const q of b.pegs)if(Math.hypot(q.x-m.x,q.y-m.y)<0.28+q.r+0.08)np++;
    const wall=m.x<0.4||m.x>11.6?1:0, key=`canicas:${Math.min(3,nm)} segs:${ns} clavos:${np} pared:${wall}`; h.near[key]=(h.near[key]||0)+1;
    (ex[s.t]=ex[s.t]||[]).length<4&&ex[s.t].push(`${T.MAPS[mi].name} S${si} x=${m.x.toFixed(2)} y=${(m.y-w.y0).toFixed(1)} (rel ${(m.y-s.y).toFixed(2)}/${s.h.toFixed(1)}) v=(${m.vx.toFixed(1)},${m.vy.toFixed(1)}) t=${T.raceT.toFixed(1)}`);}});}
for(const t in H){const h=H[t];console.log(`\n== ${t}: ${h.n} patadas\n  por x (0..12): ${h.x.join(' ')}\n  por altura (8 tramos): ${h.y.join(' ')}`);
  console.log('  contexto:',Object.entries(h.near).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>v+'× '+k).join(' | '));console.log('  ej:',ex[t].join('\n      '));}
